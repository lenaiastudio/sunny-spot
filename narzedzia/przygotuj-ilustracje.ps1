# Przygotowanie ilustracji z Ideogram do aplikacji.
# Wyrównuje kolor papieru do tła aplikacji (także ciemniejsze rogi), kadruje rysunek
# i zapisuje lekki JPG. Przykład:
#   .\narzedzia\przygotuj-ilustracje.ps1 -Src zrodla\1-powitanie.png -Dst img\powitanie.jpg -Ratio 2
# -Ratio: proporcje kadru (szerokość / wysokość).
# -Fill, -FillY: jaką część szerokości i wysokości kadru może zająć rysunek. Kadr jest tak duży,
#   żeby rysunek zmieścił się w obu kierunkach (o ile pozwala na to oryginał).
# -ShiftY: przesunięcie kadru w pionie, jako część jego wysokości (ujemne w górę).
# -OutW: szerokość wyniku w pikselach.
# -Target: kolor papieru po korekcie, równy kolorowi powierzchni, na której leży obraz:
#   #FBF4EA tło strony, #FFFCF7 karta (.card), #F6EBDD miękka ramka (.soft).
param(
  [Parameter(Mandatory)] [string]$Src,
  [Parameter(Mandatory)] [string]$Dst,
  [double]$Ratio = 2.0,      # width / height of the crop
  [double]$Fill = 0.9,       # max share of crop width taken by the drawing
  [double]$FillY = 0.84,     # max share of crop height taken by the drawing (edges fade in the app)
  [double]$ShiftY = 0,
  [int]$OutW = 1200,
  [int]$Quality = 84,
  [string]$Target = '#FBF4EA' # paper colour after correction
)
$code = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;
using System.Text;

public static class Illu
{
    static double[] Solve(double[,] A, double[] b)
    {
        int n = b.Length;
        double[,] M = new double[n, n + 1];
        for (int i = 0; i < n; i++) { for (int j = 0; j < n; j++) M[i, j] = A[i, j]; M[i, n] = b[i]; }
        for (int c = 0; c < n; c++)
        {
            int p = c;
            for (int r = c + 1; r < n; r++) if (Math.Abs(M[r, c]) > Math.Abs(M[p, c])) p = r;
            for (int k = 0; k <= n; k++) { double t = M[c, k]; M[c, k] = M[p, k]; M[p, k] = t; }
            for (int r = 0; r < n; r++)
            {
                if (r == c) continue;
                double fct = M[r, c] / M[c, c];
                for (int k = c; k <= n; k++) M[r, k] -= fct * M[c, k];
            }
        }
        double[] x = new double[n];
        for (int i = 0; i < n; i++) x[i] = M[i, n] / M[i, i];
        return x;
    }

    static void Feat(double x, double y, double[] f) { f[0] = 1; f[1] = x; f[2] = y; f[3] = x * x; f[4] = x * y; f[5] = y * y; }
    static double Eval(double[] c, double x, double y) { return c[0] + c[1] * x + c[2] * y + c[3] * x * x + c[4] * x * y + c[5] * y * y; }

    // Bounding box of pixels that differ from the paper by more than thr (sum of channel differences).
    static int[] InkBox(byte[] px, int stride, int W, int H, double[][] fit, double pr, double pg, double pb, int thr)
    {
        int[] rows = new int[H], cols = new int[W];
        for (int y = 0; y < H; y++)
        {
            double ny = 2.0 * y / (H - 1) - 1;
            for (int x = 0; x < W; x++)
            {
                double r = pr, g = pg, b = pb;
                if (fit != null) { double nx = 2.0 * x / (W - 1) - 1; r = Eval(fit[0], nx, ny); g = Eval(fit[1], nx, ny); b = Eval(fit[2], nx, ny); }
                int i = y * stride + x * 3;
                double d = Math.Abs(px[i + 2] - r) + Math.Abs(px[i + 1] - g) + Math.Abs(px[i] - b);
                if (d > thr) { rows[y]++; cols[x]++; }
            }
        }
        // An edge needs 8 neighbouring columns (rows) with ink, so single specks on the paper do not count.
        return new int[] { First(cols, 3, 8), First(rows, 3, 8), Last(cols, 3, 8), Last(rows, 3, 8) };
    }

    static int First(int[] a, int need, int run)
    {
        for (int i = 0; i + run <= a.Length; i++)
        {
            bool ok = true;
            for (int k = 0; k < run; k++) if (a[i + k] < need) { ok = false; i += k; break; }
            if (ok) return i;
        }
        return 0;
    }

    static int Last(int[] a, int need, int run)
    {
        for (int i = a.Length - 1; i - run + 1 >= 0; i--)
        {
            bool ok = true;
            for (int k = 0; k < run; k++) if (a[i - k] < need) { ok = false; i -= k; break; }
            if (ok) return i;
        }
        return a.Length - 1;
    }

    public static string Run(string src, string dst, double ratio, double fill, double fillY, double shiftY, int outW, long quality, int tr, int tg, int tb)
    {
        StringBuilder log = new StringBuilder();
        Bitmap bmp = new Bitmap(src);
        int W = bmp.Width, H = bmp.Height;
        BitmapData bd = bmp.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
        int stride = bd.Stride;
        byte[] px = new byte[stride * H];
        Marshal.Copy(bd.Scan0, px, 0, px.Length);
        bmp.UnlockBits(bd);
        bmp.Dispose();
        log.AppendFormat("source {0}x{1}\n", W, H);

        // Pass 1: rough paper colour from the outer 3% frame.
        int bw = Math.Max(4, (int)(Math.Min(W, H) * 0.03));
        double sr = 0, sg = 0, sb = 0; long cnt = 0;
        for (int y = 0; y < H; y += 2) for (int x = 0; x < W; x += 2)
        {
            if (x >= bw && x < W - bw && y >= bw && y < H - bw) continue;
            int i = y * stride + x * 3; sb += px[i]; sg += px[i + 1]; sr += px[i + 2]; cnt++;
        }
        double pr = sr / cnt, pg = sg / cnt, pb = sb / cnt;
        log.AppendFormat("rough paper {0:F0},{1:F0},{2:F0}\n", pr, pg, pb);
        int[] box = InkBox(px, stride, W, H, null, pr, pg, pb, 90);
        log.AppendFormat("drawing box (rough) {0},{1} - {2},{3}\n", box[0], box[1], box[2], box[3]);

        // Pass 2: smooth quadratic paper surface fitted outside the drawing. When the drawing reaches
        // the edge of the image, the outer frame still gives paper samples (ink pixels skipped),
        // so the surface is fitted on all sides instead of being extrapolated.
        int m = 40;
        double[,] A = new double[6, 6];
        double[] vr = new double[6], vg = new double[6], vb = new double[6], f = new double[6];
        for (int y = 0; y < H; y += 3) for (int x = 0; x < W; x += 3)
        {
            int i = y * stride + x * 3;
            if (x > box[0] - m && x < box[2] + m && y > box[1] - m && y < box[3] + m)
            {
                bool frame = x < bw || x >= W - bw || y < bw || y >= H - bw;
                if (!frame || Math.Abs(px[i + 2] - pr) + Math.Abs(px[i + 1] - pg) + Math.Abs(px[i] - pb) > 60) continue;
            }
            Feat(2.0 * x / (W - 1) - 1, 2.0 * y / (H - 1) - 1, f);
            for (int a = 0; a < 6; a++)
            {
                for (int c = 0; c < 6; c++) A[a, c] += f[a] * f[c];
                vr[a] += f[a] * px[i + 2]; vg[a] += f[a] * px[i + 1]; vb[a] += f[a] * px[i];
            }
        }
        double[][] fit = new double[][] { Solve(A, vr), Solve(A, vg), Solve(A, vb) };
        double[,] probe = { { 0, 0 }, { -1, -1 }, { 1, -1 }, { -1, 1 }, { 1, 1 } };
        string[] names = { "centre", "top-left", "top-right", "bottom-left", "bottom-right" };
        for (int k = 0; k < 5; k++)
            log.AppendFormat("paper {0}: {1:F0},{2:F0},{3:F0}\n", names[k], Eval(fit[0], probe[k, 0], probe[k, 1]), Eval(fit[1], probe[k, 0], probe[k, 1]), Eval(fit[2], probe[k, 0], probe[k, 1]));
        box = InkBox(px, stride, W, H, fit, 0, 0, 0, 60);
        log.AppendFormat("drawing box {0},{1} - {2},{3}\n", box[0], box[1], box[2], box[3]);

        // Crop: big enough for the drawing to take at most `fill` of the width and `fillY` of the height,
        // centred on the drawing (plus shiftY), clamped to the image.
        int bwid = box[2] - box[0] + 1, bhei = box[3] - box[1] + 1;
        double need = Math.Max(bwid / fill, bhei / fillY * ratio);
        int cw = (int)Math.Round(Math.Min(W, need));
        int ch = (int)Math.Round(cw / ratio);
        if (ch > H) { ch = H; cw = (int)Math.Round(H * ratio); }
        int cx = (box[0] + box[2]) / 2 - cw / 2;
        int cy = (box[1] + box[3]) / 2 - ch / 2 + (int)Math.Round(shiftY * ch);
        cx = Math.Max(0, Math.Min(W - cw, cx)); cy = Math.Max(0, Math.Min(H - ch, cy));
        log.AppendFormat("crop {0},{1} {2}x{3}\n", cx, cy, cw, ch);
        // Report the parts of the drawing that fall outside the crop or into the faded edges (3% / 8%).
        int cutL = cx - box[0], cutR = box[2] - (cx + cw - 1), cutT = cy - box[1], cutB = box[3] - (cy + ch - 1);
        if (cutL > 0 || cutR > 0 || cutT > 0 || cutB > 0)
            log.AppendFormat("drawing cut: left {0}, right {1}, top {2}, bottom {3} px\n", Math.Max(0, cutL), Math.Max(0, cutR), Math.Max(0, cutT), Math.Max(0, cutB));
        log.AppendFormat("margins in crop: left {0:F1}%, right {1:F1}%, top {2:F1}%, bottom {3:F1}%\n",
            100.0 * (box[0] - cx) / cw, 100.0 * (cx + cw - 1 - box[2]) / cw, 100.0 * (box[1] - cy) / ch, 100.0 * (cy + ch - 1 - box[3]) / ch);

        // Flat-field: divide by the paper surface, multiply by the target colour.
        Bitmap crop = new Bitmap(cw, ch, PixelFormat.Format24bppRgb);
        BitmapData cd = crop.LockBits(new Rectangle(0, 0, cw, ch), ImageLockMode.WriteOnly, PixelFormat.Format24bppRgb);
        int cs = cd.Stride;
        byte[] outPx = new byte[cs * ch];
        for (int y = 0; y < ch; y++)
        {
            int sy = y + cy; double ny = 2.0 * sy / (H - 1) - 1;
            for (int x = 0; x < cw; x++)
            {
                int sx = x + cx; double nx = 2.0 * sx / (W - 1) - 1;
                int i = sy * stride + sx * 3, o = y * cs + x * 3;
                double r = px[i + 2] * tr / Eval(fit[0], nx, ny);
                double g = px[i + 1] * tg / Eval(fit[1], nx, ny);
                double b = px[i] * tb / Eval(fit[2], nx, ny);
                outPx[o + 2] = (byte)Math.Max(0, Math.Min(255, Math.Round(r)));
                outPx[o + 1] = (byte)Math.Max(0, Math.Min(255, Math.Round(g)));
                outPx[o] = (byte)Math.Max(0, Math.Min(255, Math.Round(b)));
            }
        }
        Marshal.Copy(outPx, 0, cd.Scan0, outPx.Length);
        crop.UnlockBits(cd);

        int outH = (int)Math.Round(outW / ratio);
        Bitmap res = new Bitmap(outW, outH, PixelFormat.Format24bppRgb);
        using (Graphics gr = Graphics.FromImage(res))
        using (ImageAttributes ia = new ImageAttributes())
        {
            gr.InterpolationMode = InterpolationMode.HighQualityBicubic;
            gr.PixelOffsetMode = PixelOffsetMode.HighQuality;
            gr.CompositingQuality = CompositingQuality.HighQuality;
            gr.SmoothingMode = SmoothingMode.HighQuality;
            ia.SetWrapMode(WrapMode.TileFlipXY);
            gr.DrawImage(crop, new Rectangle(0, 0, outW, outH), 0, 0, cw, ch, GraphicsUnit.Pixel, ia);
        }
        crop.Dispose();
        ImageCodecInfo jpeg = null;
        foreach (ImageCodecInfo ci in ImageCodecInfo.GetImageEncoders()) if (ci.MimeType == "image/jpeg") jpeg = ci;
        EncoderParameters ep = new EncoderParameters(1);
        ep.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, quality);
        res.Save(dst, jpeg, ep);
        res.Dispose();
        log.AppendFormat("saved {0}x{1}\n", outW, outH);
        return log.ToString();
    }
}
'@
if (-not ('Illu' -as [type])) { Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing }
$t = [System.Drawing.ColorTranslator]::FromHtml($Target)
$out = if ([System.IO.Path]::IsPathRooted($Dst)) { $Dst } else { Join-Path (Get-Location).Path $Dst }
$out = [System.IO.Path]::GetFullPath($out)
[Illu]::Run((Resolve-Path $Src).Path, $out, $Ratio, $Fill, $FillY, $ShiftY, $OutW, $Quality, $t.R, $t.G, $t.B)
"bytes " + (Get-Item $out).Length
