window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'strperms',title:'Find All Permutations of a String (Distinct & Duplicates)',lc:47,pat:'Backtracking',lvl:'Medium',star:1,pdf:1,
statement:`<p>Di gayi string ke saare permutations print/return karo. <b>Dono cases cover karo:</b> (1) saare characters distinct hon (<code>"abc"</code> -> 6), aur (2) characters repeat ho rahe hon (<code>"aab"</code> -> sirf 3 unique permutations: <code>"aab", "aba", "baa"</code>).</p>`,
ex:`"abc" -> abc acb bac bca cab cba
"aab" -> aab aba baa`,
think:[`<b>PDF Round 2 exact question!</b> Interviewer aksar whiteboard pe <code>"abc"</code> deke poochta hai, aur phir follow-up mein bolta hai: "Agar string mein duplicate characters hon jaise <code>'aab'</code> toh duplicate output kaise rokoge?"`,
`<b>Method 1 (In-place Swap Backtracking — best space):</b> Index <code>idx</code> pe baaki har index <code>i = idx..n-1</code> ko swap karke fix karo, recurse <code>idx+1</code> pe, aur wapas swap (backtrack) karo. Duplicate rokne ke liye is depth pe ek <code>unordered_set&lt;char&gt; seen</code> (ya 256-bit mask) rakho taaki same character dobara <code>idx</code> position pe na aaye!`,
`<b>Method 2 (Lexicographic Sort + next_permutation / used[]):</b> String ko sort kar do. Loop mein agar <code>i > 0 && s[i] == s[i-1] && !used[i-1]</code> ho toh skip karo! Aur agar sorted order mein iterative chahiye toh <code>do { ... } while (next_permutation(s.begin(), s.end()));</code> likh do (par next_permutation ka logic khud likhne aana chahiye!).`],
dry:`s = "aab", idx = 0:
i=0 ('a'): seen={'a'}, swap(0,0)->"aab" -> recurse idx=1:
   idx=1, i=1('a'): seen={'a'} -> "aab" | i=2('b'): seen={'a','b'} -> "aba"
i=1 ('a'): already in seen at idx=0 -> SKIP! (avoids duplicate subtree)
i=2 ('b'): swap(0,2)->"baa" -> recurse idx=1 -> "baa" (i=2 'a' skipped!)`,
code:`#include <bits/stdc++.h>
using namespace std;

// In-place swap backtracking; works for BOTH distinct & duplicate characters!
void permuteHelper(string& s, int idx, vector<string>& res) {
    if (idx == (int)s.size()) {
        res.push_back(s);
        return;
    }
    unordered_set<char> usedAtThisPos; // is position pe same char repeat mat karo
    for (int i = idx; i < (int)s.size(); i++) {
        if (usedAtThisPos.count(s[i])) continue;
        usedAtThisPos.insert(s[i]);
        swap(s[idx], s[i]);
        permuteHelper(s, idx + 1, res);
        swap(s[idx], s[i]);            // backtrack
    }
}

vector<string> stringPermutations(string s) {
    vector<string> res;
    if (s.empty()) return res;
    permuteHelper(s, 0, res);
    return res;
}

int main() {
    for (auto& p : stringPermutations("abc")) cout << p << " ";
    cout << endl; // abc acb bac bca cba cab
    for (auto& p : stringPermutations("aab")) cout << p << " ";
    cout << endl; // aab aba baa
    return 0;
}`,
cx:`O(n! · n) worst case (distinct chars), O(n) recursion stack space.`,
edge:[`Empty string ""`,`Duplicate characters jaise "aab" ya "aaa" -> unique permutations chahiye toh seen set ya sort+used check zaroori hai`],
follow:[`Sorted lexicographic order mein kaise print karoge? Pehle string sort karo aur used[] boolean array (with s[i]==s[i-1] && !used[i-1] skip) use karo — swap karne se sorted order bigadta hai.`]},

{id:'restoreip',title:'Restore IP Addresses',lc:93,pat:'Backtracking',lvl:'Medium',star:1,pdf:1,
statement:`<p>Digits ki string mein 3 dots laga ke saare valid IPv4 addresses return karo. Har part 0–255 hona chahiye, aur leading zeros allowed nahi (<code>"0"</code> chalega, <code>"01"</code> nahi).</p>`,
ex:`"25525511135" -> ["255.255.11.135","255.255.111.35"]
"0000" -> ["0.0.0.0"]`,
think:[`<b>Senior Round 2 exact question!</b> Har step pe 4 parts mein se ek choose karna hai — har part ki length 1, 2, ya 3 ho sakti hai.`,
`<b>Pruning rules jahan interviewer marks deta hai:</b> 1) Agar <code>len > 1 && part[0] == '0'</code> toh <code>break</code> (leading zero, aage lambi string bhi invalid hogi). 2) Agar <code>stoi(part) > 255</code> toh <code>break</code>. 3) Remaining length check: agar <code>left < need || left > 3 * need</code> toh turant return!`,
`Base case: 4 parts ban chuke hain AND <code>left == 0</code> toh answer mein add karo.`],
dry:`"0000": part1 "0" ("00" skipped: leading zero) -> "0" -> "0" -> "0" -> "0.0.0.0"`,
code:`#include <bits/stdc++.h>
using namespace std;

void backtrack(const string& s, int i, int parts, string cur, vector<string>& res) {
    int left = (int)s.size() - i;
    if (parts == 4) {
        if (left == 0) res.push_back(cur.substr(0, cur.size() - 1)); // trailing '.' hatao
        return;
    }
    int need = 4 - parts;
    if (left < need || left > 3 * need) return; // length prune
    for (int len = 1; len <= 3 && i + len <= (int)s.size(); len++) {
        string part = s.substr(i, len);
        if (len > 1 && part[0] == '0') break;
        if (stoi(part) > 255) break;
        backtrack(s, i + len, parts + 1, cur + part + ".", res);
    }
}

vector<string> restoreIpAddresses(const string& s) {
    vector<string> res;
    backtrack(s, 0, 0, "", res);
    return res;
}

int main() {
    for (auto& ip : restoreIpAddresses("25525511135")) cout << ip << " ";
    cout << endl;
    for (auto& ip : restoreIpAddresses("101023")) cout << ip << " ";
    cout << endl;
    return 0;
}`,
cx:`Max 3⁴ = 81 paths -> O(1) time & space for valid length ≤ 12.`,
edge:[`Length < 4 ya > 12 pe koi IP nahi ban sakti`,`Leading zeros "01" vs valid single "0"`]},

{id:'validsudoku',title:'Valid Sudoku (Single Pass Bitmask)',lc:36,pat:'Backtracking',lvl:'Medium',star:1,pdf:1,
statement:`<p>9×9 partly-filled Sudoku board ko <b>ek single pass</b> mein validate karo: har row, har column, aur har 3×3 sub-box mein digits 1–9 bina repeat hue hone chahiye (empty cells <code>'.'</code> ignore karo).</p>`,
ex:`Standard 9x9 board -> true agar koi duplicate nahi, warna false`,
think:[`<b>PDF Round 4 (Tech Interview 3) Part 1 exact question!</b> Interviewer ne pehle puchha: "Write code to validate if Sudoku is correct in a single pass."`,
`3 integer arrays (size 9) banao: <code>row[9]</code>, <code>col[9]</code>, <code>box[9]</code>. Har integer ek bitmask hai jisme bit <code>d</code> batata hai digit <code>d</code> aa chuka hai ya nahi.`,
`Cell <code>(r, c)</code> ka 3×3 box index hota hai: <code>b = (r / 3) * 3 + (c / 3)</code>.`,
`Single nested loop <code>r = 0..8, c = 0..8</code>: agar <code>board[r][c] == '.'</code> toh skip. Warna <code>bit = 1 &lt;&lt; (board[r][c] - '0')</code>. Agar <code>(row[r] | col[c] | box[b]) &amp; bit</code> true hai, matlab duplicate mila -> turant <code>return false;</code>! Warna teeno masks mein bit set kar do.`],
dry:`(0,0)='5' -> bit=1<<5, box=0 -> set row[0], col[0], box[0]
(0,3)='5' -> row[0] & (1<<5) already non-zero -> duplicate! return false`,
code:`#include <bits/stdc++.h>
using namespace std;

bool isValidSudoku(const vector<vector<char>>& board) {
    int row[9] = {0}, col[9] = {0}, box[9] = {0};
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == '.') continue;
            if (board[r][c] < '1' || board[r][c] > '9') return false;
            int bit = 1 << (board[r][c] - '0');
            int b = (r / 3) * 3 + (c / 3);
            if ((row[r] | col[c] | box[b]) & bit) return false; // duplicate found!
            row[r] |= bit;
            col[c] |= bit;
            box[b] |= bit;
        }
    }
    return true;
}

int main() {
    vector<string> g = {"53..7....","6..195...",".98....6.","8...6...3","4..8.3..1",
                        "7...2...6",".6....28.","...419..5","....8..79"};
    vector<vector<char>> b(9);
    for (int i = 0; i < 9; i++) b[i] = vector<char>(g[i].begin(), g[i].end());
    cout << boolalpha << isValidSudoku(b) << " "; // true
    b[0][1] = '5'; // duplicate 5 in row 0
    cout << isValidSudoku(b) << endl;             // false
    return 0;
}`,
cx:`O(81) = O(1) time (single pass!), O(27 ints) = O(1) space.`,
edge:[`Invalid characters (< '1' ya > '9') guard kar lo`,`Board empty/non-9x9 ho toh size guard`,`Single pass check mein hi row, col aur box teeno verify ho jaate hain`],
follow:[`Agar board already full hai aur validity check karni hai toh bas empty '.' bhi allow mat karo.`]},

{id:'sudoku',title:'Sudoku Solver: Backtracking, phir WITHOUT Backtracking',lc:37,pat:'Backtracking',lvl:'Hard',star:1,pdf:1,
statement:`<p>9×9 Sudoku solve karo. <b>DONO REVIEWS (Senior R3 + PDF R4 Part 2) ka favourite question:</b> "Backtracking ke bina Sudoku solver banao!" Dono versions aur unka exact trade-off seekho.</p>`,
ex:`5 3 . | . 7 . | . . .   ->   5 3 4 | 6 7 8 | 9 1 2 ...`,
think:[`<b>Bitmasks:</b> <code>rowM[r], colM[c], boxM[b]</code> mein jo digits used hain unka bit 1 hota hai. Cell <code>(r, c)</code> ke valid candidates = <code>~(rowM[r] | colM[c] | boxM[b]) &amp; 0x3FE</code> (bits 1..9).`,
`<b>Version 1 (MRV Backtracking):</b> Hamesha woh empty cell chuno jiske <b>sabse kam candidates</b> hon (Minimum Remaining Values). Try karo, recurse karo, fail hone pe undo karo.`,
`<b>Version 2 (WITHOUT Backtracking — Constraint Propagation / Human Logic):</b> Bina ek bhi guess/undo kiye 2 rules tab tak chalao jab tak board change hona band na ho:`,
`• <b>Rule 1 — Naked Single:</b> Agar kisi cell mein sirf 1 candidate bacha hai (<code>__builtin_popcount(m) == 1</code>), woh digit pakka wahin jayega!`,
`• <b>Rule 2 — Hidden Single:</b> Kisi row, column ya box mein agar digit <code>d</code> sirf ek hi cell mein fit ho sakta hai, toh usse wahan place kar do (chahe us cell ke aur candidates bhi hon!).`,
`<b>Senior Interviewer ko sach aur smart answer kya dena hai:</b> "Sir, pure constraint propagation deterministic aur polynomial hai aur kabhi undo nahi karta — yeh saare logic-solvable (newspaper/easy-medium-hard) Sudokus solve kar deta hai. Lekin general Sudoku <b>NP-complete</b> hai: sabse mushkil puzzles (jaise Arto Inkala wale) pe ek point ke baad bina guess kiye aage nahi badh sakte, aur guess karna hi backtracking hai. Production/real solver mein hum pehle Constraint Propagation chalate hain (90% board bhar jata hai), aur sirf phasne par MRV backtracking pe fallback karte hain!"`],
code:`#include <bits/stdc++.h>
using namespace std;
using Board = vector<vector<char>>;

int rowM[9], colM[9], boxM[9];
int boxOf(int r, int c) { return (r / 3) * 3 + c / 3; }
int candidates(int r, int c) { return ~(rowM[r] | colM[c] | boxM[boxOf(r, c)]) & 0x3FE; }
void setD(Board& b, int r, int c, int d)   { b[r][c] = '0' + d; rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[boxOf(r, c)] |= 1 << d; }
void unsetD(Board& b, int r, int c, int d) { b[r][c] = '.'; rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[boxOf(r, c)] &= ~(1 << d); }
void init(Board& b) {
    memset(rowM, 0, sizeof rowM); memset(colM, 0, sizeof colM); memset(boxM, 0, sizeof boxM);
    for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) if (b[r][c] != '.') setD(b, r, c, b[r][c] - '0');
}

// Version 1: Backtracking with MRV (fewest candidates first)
bool solveBT(Board& b) {
    int br = -1, bc = -1, bestCount = 10;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (b[r][c] == '.') {
                int cnt = __builtin_popcount(candidates(r, c));
                if (cnt < bestCount) { bestCount = cnt; br = r; bc = c; }
            }
    if (br == -1) return true;
    int m = candidates(br, bc);
    for (int d = 1; d <= 9; d++) {
        if (!(m >> d & 1)) continue;
        setD(b, br, bc, d);
        if (solveBT(b)) return true;
        unsetD(b, br, bc, d);
    }
    return false;
}

// Version 2: WITHOUT Backtracking — Pure Constraint Propagation
bool solveNoBT(Board& b) {
    bool changed = true;
    while (changed) {
        changed = false;
        // Rule 1: Naked Single
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (b[r][c] != '.') continue;
                int m = candidates(r, c);
                if (m == 0) return false; // contradiction (invalid board)
                if (__builtin_popcount(m) == 1) { setD(b, r, c, __builtin_ctz(m)); changed = true; }
            }
        // Rule 2: Hidden Single across every row(t=0), col(t=1), box(t=2)
        for (int t = 0; t < 3; t++)
            for (int u = 0; u < 9; u++)
                for (int d = 1; d <= 9; d++) {
                    int cnt = 0, lr = -1, lc = -1; bool placed = false;
                    for (int k = 0; k < 9; k++) {
                        int r = (t == 0) ? u : (t == 1) ? k : (u / 3) * 3 + k / 3;
                        int c = (t == 0) ? k : (t == 1) ? u : (u % 3) * 3 + k % 3;
                        if (b[r][c] == '0' + d) { placed = true; break; }
                        if (b[r][c] == '.' && (candidates(r, c) >> d & 1)) { cnt++; lr = r; lc = c; }
                    }
                    if (!placed && cnt == 1) { setD(b, lr, lc, d); changed = true; }
                }
    }
    for (auto& row : b) for (char ch : row) if (ch == '.') return false;
    return true;
}

Board parse(const vector<string>& g) { Board b(9); for (int i=0;i<9;i++) b[i]=vector<char>(g[i].begin(),g[i].end()); return b; }

int main() {
    vector<string> g = {"53..7....","6..195...",".98....6.","8...6...3","4..8.3..1",
                        "7...2...6",".6....28.","...419..5","....8..79"};
    Board a = parse(g); init(a);
    cout << "noBT solved: " << solveNoBT(a) << endl; // 1
    Board b = parse(g); init(b);
    cout << "BT solved:   " << solveBT(b) << " same=" << (a == b) << endl; // 1 1
    return 0;
}`,
cx:`Propagation: O(1) deterministic for 9×9 (max 81 passes). Backtracking: exponential worst case, tiny with MRV.`,
edge:[`Invalid board pe propagation ko kisi empty cell mein 0 candidates milte hain -> return false`,`Bahut hard puzzle jisme guessing zaroori hai wahan solveNoBT partial fill karke false return karega — interviewer ko batana ki yahi expected behaviour hai`],
follow:[`Stronger human rules: Naked Pairs (do cells mein sirf {2,7} ho toh us row/box ke baaki cells se 2 aur 7 hata do) aur Pointing Pairs.`,`Algorithm X (Dancing Links / DLX) exact cover ke liye sabse fast exact solver hai.`]},

{id:'nqueens',title:'N-Queens',lc:51,pat:'Backtracking',lvl:'Hard',star:0,
statement:`<p>n×n chessboard pe n queens rakho taaki koi do attack na karein.</p>`,
ex:`n=4 -> 2 solutions, n=8 -> 92 solutions`,
think:[`Har row mein exact 1 queen aayegi. Safety O(1) mein check karne ke liye 3 boolean arrays: <code>colUsed[n]</code>, <code>d1[2n]</code> (<code>r - c + n - 1</code>), aur <code>d2[2n]</code> (<code>r + c</code>).`],
code:`#include <bits/stdc++.h>
using namespace std;

void place(int r, int n, vector<string>& b, vector<bool>& col, vector<bool>& d1, vector<bool>& d2, vector<vector<string>>& res) {
    if (r == n) { res.push_back(b); return; }
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r - c + n - 1] || d2[r + c]) continue;
        b[r][c] = 'Q'; col[c] = d1[r - c + n - 1] = d2[r + c] = true;
        place(r + 1, n, b, col, d1, d2, res);
        b[r][c] = '.'; col[c] = d1[r - c + n - 1] = d2[r + c] = false;
    }
}

int main() {
    int n = 4;
    vector<string> b(n, string(n, '.'));
    vector<bool> col(n), d1(2*n), d2(2*n);
    vector<vector<string>> res;
    place(0, n, b, col, d1, d2, res);
    cout << res.size() << " solutions" << endl; // 2
    return 0;
}`,
cx:`O(n!) worst case, O(n) space.`},

{id:'genparen',title:'Generate Parentheses',lc:22,pat:'Backtracking',lvl:'Medium',star:0,
statement:`<p>n pairs ke saare valid parentheses combinations generate karo.</p>`,
ex:`n=3 -> ["((()))","(()())","(())()","()(())","()()()"]`,
think:[`Sirf valid prefixes build karo: <code>'('</code> tab add karo jab <code>open &lt; n</code>, aur <code>')'</code> tab jab <code>close &lt; open</code>. Total answers nth Catalan number hote hain.`],
code:`#include <bits/stdc++.h>
using namespace std;

void gen(int n, int open, int close, string& cur, vector<string>& res) {
    if ((int)cur.size() == 2 * n) { res.push_back(cur); return; }
    if (open < n)     { cur.push_back('('); gen(n, open + 1, close, cur, res); cur.pop_back(); }
    if (close < open) { cur.push_back(')'); gen(n, open, close + 1, cur, res); cur.pop_back(); }
}

int main() {
    vector<string> res; string cur;
    gen(3, 0, 0, cur, res);
    for (auto& s : res) cout << s << " ";
    cout << endl;
    return 0;
}`,
cx:`O(4ⁿ / √n) Catalan strings.`},

{id:'subsets',title:'Subsets & Integer Permutations',lc:78,pat:'Backtracking',lvl:'Medium',star:0,
statement:`<p>Distinct numbers ke saare subsets (LC 78) aur permutations (LC 46) generate karo.</p>`,
ex:`subsets [1,2,3] -> 8 subsets | perms [1,2,3] -> 6 perms`,
think:[`Subsets mein recursion tree ka har node answer hai (<code>start</code> se loop chala ke <code>i+1</code> bhejo). Permutations mein <code>used[]</code> rakh ke 0 se n-1 loop chalao.`],
code:`#include <bits/stdc++.h>
using namespace std;

void subsets(const vector<int>& a, int start, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);
    for (int i = start; i < (int)a.size(); i++) {
        cur.push_back(a[i]);
        subsets(a, i + 1, cur, out);
        cur.pop_back();
    }
}

int main() {
    vector<int> cur; vector<vector<int>> out;
    subsets({1,2,3}, 0, cur, out);
    cout << out.size() << " subsets" << endl; // 8
    return 0;
}`,
cx:`Subsets: O(2ⁿ · n), Permutations: O(n! · n).`},

{id:'wordsearch',title:'Word Search (Grid Backtracking)',lc:79,pat:'Backtracking',lvl:'Medium',star:0,
statement:`<p>2D char board mein check karo ki given <code>word</code> adjacent cells (4 directions, same cell reuse nahi) se ban sakta hai ya nahi.</p>`,
ex:`board=[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word="ABCCED" -> true`,
think:[`Har cell jahan <code>board[r][c] == word[0]</code> ho wahan se DFS chalao. Visit mark karne ke liye cell ko temporarily <code>'#'</code> kar do, aur backtrack karte waqt original character restore kar do.`],
code:`#include <bits/stdc++.h>
using namespace std;

bool dfs(vector<vector<char>>& b, const string& w, int r, int c, int idx) {
    if (idx == (int)w.size()) return true;
    if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != w[idx]) return false;
    char tmp = b[r][c];
    b[r][c] = '#'; // visited
    bool ok = dfs(b, w, r+1, c, idx+1) || dfs(b, w, r-1, c, idx+1) ||
              dfs(b, w, r, c+1, idx+1) || dfs(b, w, r, c-1, idx+1);
    b[r][c] = tmp; // restore
    return ok;
}

bool exist(vector<vector<char>> b, const string& w) {
    for (int r = 0; r < (int)b.size(); r++)
        for (int c = 0; c < (int)b[0].size(); c++)
            if (dfs(b, w, r, c, 0)) return true;
    return false;
}

int main() {
    cout << boolalpha << exist({{'A','B','C','E'},{'S','F','C','S'},{'A','D','E','E'}}, "ABCCED") << endl; // true
    return 0;
}`,
cx:`O(R · C · 3^L) time, O(L) stack space.`}
);
