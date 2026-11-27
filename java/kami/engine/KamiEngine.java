package kami.engine;

/**
 * Cau noi Java <-> lib C++ (libkamiengine.so) cua engine Co Tuong Kami (port tu ban JS 9_10 / fixed20).
 *
 * Quy uoc:
 *  - Ban co: chuoi 90 ky tu, hang 0 (quan DEN, chu thuong) -> hang 9 (quan DO, chu hoa), moi hang 9 cot.
 *    R N B A K C P = Do (Xe Ma Tuong Si Tuong-soai Phao Tot), r n b a k c p = Den, '.' hoac ' ' = trong.
 *  - Nuoc di: so nguyen = from | (to << 7), o = hang*9 + cot.  Dung pack()/unpack*().
 *  - GOI search() TREN LUONG NEN (Thread), KHONG goi tren UI thread. stop() goi duoc tu luong khac.
 */
public final class KamiEngine {
    private static boolean loaded = false;
    private static boolean ok = false;

    /** Goi 1 lan luc khoi dong. Tra ve false neu khong nap duoc .so (khi do dung engine JS du phong). */
    public static synchronized boolean init() {
        if (!loaded) {
            loaded = true;
            try { System.loadLibrary("kamiengine"); nInit(); ok = true; }
            catch (Throwable t) { ok = false; }
        }
        return ok;
    }
    public static boolean isReady() { return ok; }

    public static final class Result {
        public int move;        // nuoc di dong goi (from|to<<7); 0 neu khong co
        public int depth;       // do sau hoan tat
        public double score;    // diem (theo phe vua di), don vi "centipawn" cua engine
        public double nodes;
        public boolean only;    // chi co 1 nuoc hop le
        public int ponder;      // nuoc ponder (0 = khong co)
        public double ms;
    }

    /** Lich su lap nuoc (tuong ung _RH/_RH2/_RCH/_RCP/_REPN cua ban JS). Co the de null => tat luat lap. */
    public static final class Rep {
        public int n;           // = so nuoc da di
        public int[] h1, h2;    // zobrist 2x32 cua vi tri 0..n (cung bang Z cua JS)
        public byte[] chk, cap; // chk[j]=1 neu ben vua di dang chieu; cap[j]=1 neu nuoc vao vi tri j la an quan
    }

    public static int pack(int r1, int c1, int r2, int c2) { return (r1 * 9 + c1) | ((r2 * 9 + c2) << 7); }
    public static int fromRow(int m) { return (m & 127) / 9; }
    public static int fromCol(int m) { return (m & 127) % 9; }
    public static int toRow(int m)   { return (m >> 7) / 9; }
    public static int toCol(int m)   { return (m >> 7) % 9; }

    public static String boardToString(char[][] b) {
        StringBuilder sb = new StringBuilder(90);
        for (int r = 0; r < 10; r++) for (int c = 0; c < 9; c++) { char ch = b[r][c]; sb.append(ch == 0 || ch == ' ' ? '.' : ch); }
        return sb.toString();
    }
    public static String boardToString(String[][] b) {
        StringBuilder sb = new StringBuilder(90);
        for (int r = 0; r < 10; r++) for (int c = 0; c < 9; c++) { String s = b[r][c]; sb.append(s == null || s.isEmpty() || s.equals(" ") ? '.' : s.charAt(0)); }
        return sb.toString();
    }

    /**
     * Tim nuoc. pen[i] = diem phat cho moves[i] (hoac null). hmv/hsc/d0 = goi y tu khai cuon (0 neu khong co).
     * ply = so nuoc da di cua van (quyet dinh giai doan khai cuoc trong ham danh gia).
     */
    public static Result search(String board, boolean red, int[] moves, int[] pen, int maxDepth, int capMs,
                                int d0, int hintMove, double hintScore, int ply, Rep rep) {
        if (!ok) return null;
        double[] r = (rep == null)
            ? nSearch(board, red, moves, pen, maxDepth, capMs, d0, hintMove, hintScore, ply, -1, null, null, null, null)
            : nSearch(board, red, moves, pen, maxDepth, capMs, d0, hintMove, hintScore, ply, rep.n, rep.h1, rep.h2, rep.chk, rep.cap);
        if (r == null) return null;
        Result o = new Result();
        o.move = (int) r[0]; o.depth = (int) r[1]; o.score = r[2]; o.nodes = r[3];
        o.only = r[4] != 0; o.ponder = (int) r[5]; o.ms = r[6];
        return o;
    }
    public static boolean moveSafe(String board, boolean red, int move, int capMs, int ply, Rep rep) {
        if (!ok) return true;
        return rep == null ? nMoveSafe(board, red, move, capMs, ply, -1, null, null, null, null)
                           : nMoveSafe(board, red, move, capMs, ply, rep.n, rep.h1, rep.h2, rep.chk, rep.cap);
    }
    public static int[] legalMoves(String board, boolean red) { return ok ? nLegal(board, red) : null; }
    public static long perft(String board, boolean red, int depth) { return ok ? nPerft(board, red, depth) : -1; }
    /** Diem tinh theo goc nhin DO (+ = Do hon), chk: -1 tu tinh, 0/1 ep. */
    public static double eval(String board, boolean red, int ply, int chk) { return ok ? nEval(board, red, ply, chk) : 0; }
    public static void stop() { if (ok) nStop(); }
    public static void clearHash() { if (ok) nTtClear(); }
    public static void clearHeuristics() { if (ok) nClearHeur(); }
    /** nd: 1 = che do ponder/khong lao hoa lich su; x, open, xs: bat/tat thanh phan danh gia (-1 = giu nguyen). */
    public static void setFlags(int nd, int x, int open, int xs) { if (ok) nSetFlags(nd, x, open, xs); }

    /**
     * Dung lich su lap nuoc. Goi add() cho TUNG vi tri tu luc bat dau van (vi tri 0) den vi tri hien tai,
     * theo thu tu; wasCapture = nuoc dan toi vi tri nay co an quan khong (vi tri 0: false).
     */
    public static final class RepBuilder {
        private final int[] h1 = new int[1100], h2 = new int[1100];
        private final byte[] chk = new byte[1100], cap = new byte[1100];
        private int count = 0;
        public RepBuilder add(String board, boolean redToMove, boolean wasCapture) {
            if (!ok || count >= 1090) { count = 2000; return this; }
            long[] pi = nPosInfo(board, redToMove);
            if (pi == null) { count = 2000; return this; }
            h1[count] = (int) pi[0]; h2[count] = (int) pi[1]; chk[count] = (byte) pi[2]; cap[count] = (byte) (wasCapture ? 1 : 0);
            count++; return this;
        }
        /** null neu loi / van qua dai (>900 nuoc) => khi do engine tu tat luat lap. */
        public Rep build() {
            if (count <= 0 || count > 901) return null;
            Rep r = new Rep(); r.n = count - 1; r.h1 = h1; r.h2 = h2; r.chk = chk; r.cap = cap; return r;
        }
    }

    private static native long[] nPosInfo(String board, boolean red);
    private static native void nInit();
    private static native void nSetFlags(int nd, int x, int open, int xs);
    private static native void nTtClear();
    private static native void nClearHeur();
    private static native void nStop();
    private static native double[] nSearch(String board, boolean red, int[] moves, int[] pen, int maxD, int capMs, int d0,
                                           int hmv, double hsc, int ply, int repN, int[] rh, int[] rh2, byte[] rch, byte[] rcp);
    private static native boolean nMoveSafe(String board, boolean red, int mv, int capMs, int ply,
                                             int repN, int[] rh, int[] rh2, byte[] rch, byte[] rcp);
    private static native int[] nLegal(String board, boolean red);
    private static native long nPerft(String board, boolean red, int d);
    private static native double nEval(String board, boolean red, int ply, int chk);
}
