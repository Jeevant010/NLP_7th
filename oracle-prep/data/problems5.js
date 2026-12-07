window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'dpintro',title:'DP from scratch: recursion → memo → table (House Robber)',lc:198,pat:'DP',lvl:'Medium',star:1,
statement:`<p>Houses in a row hold money. You can't rob two adjacent houses. Return the maximum you can rob. Use this problem to learn the <b>3-step DP conversion</b> that works on every DP problem.</p>`,
ex:`[1,2,3,1] -> 4  (1 + 3)
[2,7,9,3,1] -> 12 (2 + 9 + 1)`,
think:[`<b>Step 1, write the brute-force recursion.</b> At house i you either skip it, f(i+1), or rob it, a[i] + f(i+2). So f(i) = max(f(i+1), a[i] + f(i+2)), and f(i ≥ n) = 0.`,`<b>Step 2, spot the repeated calls.</b> f(2) is reached from f(0) (by robbing) and from f(1) (by skipping). Cache the results in memo[i]. That gives O(n).`,`<b>Step 3, convert to a table.</b> dp[i] depends on dp[i+1] and dp[i+2], so fill from right to left. It only needs the last two values, so two variables are enough: O(1) space.`,`In an interview, write these four lines before any code: <b>state</b> (what f(i) means), <b>transition</b>, <b>base case</b>, and where the <b>answer</b> is.`],
dry:`a = [2,7,9,3,1]   (forward version: best[i] = max(best[i-1], best[i-2] + a[i]))
i:     0  1  2   3   4
best:  2  7  11  11  12   -> 12`,
code:`#include <bits/stdc++.h>
using namespace std;

// Step 1: plain recursion (exponential)
int robRec(const vector<int>& a, int i) {
    if (i >= (int)a.size()) return 0;
    return max(robRec(a, i + 1), a[i] + robRec(a, i + 2));
}

// Step 2: memoisation (O(n) time, O(n) space)
int robMemo(const vector<int>& a, int i, vector<int>& memo) {
    if (i >= (int)a.size()) return 0;
    if (memo[i] != -1) return memo[i];               // already solved
    return memo[i] = max(robMemo(a, i + 1, memo), a[i] + robMemo(a, i + 2, memo));
}

// Step 3: bottom-up with two variables (O(n) time, O(1) space)
int robIter(const vector<int>& a) {
    int prev2 = 0, prev1 = 0;      // best up to i-2, best up to i-1
    for (int x : a) {
        int cur = max(prev1, prev2 + x);   // skip x, or take x
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

int main() {
    vector<int> a = {2,7,9,3,1};
    vector<int> memo(a.size(), -1);
    cout << robRec(a, 0) << " " << robMemo(a, 0, memo) << " " << robIter(a) << endl;  // 12 12 12
    cout << robIter({1,2,3,1}) << endl;   // 4
    return 0;
}`,
cx:`Memo or table: O(n) time. Space O(n) with memo, O(1) with two variables.`,
follow:[`House Robber II (houses in a circle): the answer is max(rob houses 0..n−2, rob houses 1..n−1).`,`Climbing stairs: f(n) = f(n−1) + f(n−2). It's the same skeleton.`]},

{id:'coins',title:'Coin Change: fewest coins, and number of ways',lc:322,pat:'DP',lvl:'Medium',star:1,
statement:`<p>(1) Return the fewest coins that make <code>amount</code>, or −1 (LeetCode 322). (2) Return the number of combinations that make it (LeetCode 518). Each coin can be used any number of times.</p>`,
ex:`coins [1,2,5], amount 11 -> 3 (5+5+1);  ways to make 5 -> 4
coins [2], amount 3 -> -1`,
think:[`Greedy (always take the biggest coin) fails: coins [1,3,4] with amount 6 gives 4+1+1 = 3 coins, but 3+3 = 2. Say this to justify using DP.`,`<b>Fewest:</b> dp[s] = the fewest coins to make s. dp[s] = min over coins c ≤ s of dp[s−c] + 1. dp[0] = 0. Unreachable sums stay at infinity.`,`<b>Number of ways:</b> ways[s] += ways[s−c]. Put the <b>coins loop outside</b> so each combination is counted once ({1,2} and {2,1} are the same). With the sum loop outside you'd count permutations instead.`,`Both loop s upwards, which is what lets a coin be reused (unbounded knapsack).`],
dry:`fewest, coins [1,2,5]:
s:   0 1 2 3 4 5 6 7 8 9 10 11
dp:  0 1 1 2 2 1 2 2 3 3 2  3   -> 3`,
code:`#include <bits/stdc++.h>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    const int INF = INT_MAX;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;                                   // 0 coins make 0
    for (int s = 1; s <= amount; s++)
        for (int c : coins)
            if (c <= s && dp[s - c] != INF)
                dp[s] = min(dp[s], dp[s - c] + 1);   // use coin c last
    return dp[amount] == INF ? -1 : dp[amount];
}

long long countWays(const vector<int>& coins, int amount) {
    vector<long long> ways(amount + 1, 0);
    ways[0] = 1;                                 // one way to make 0: no coins
    for (int c : coins)                          // coins OUTER: combinations
        for (int s = c; s <= amount; s++)
            ways[s] += ways[s - c];
    return ways[amount];
}

int main() {
    cout << coinChange({1,2,5}, 11) << " " << coinChange({2}, 3) << " "
         << coinChange({1,3,4}, 6) << endl;                 // 3 -1 2
    cout << countWays({1,2,5}, 5) << " " << countWays({2}, 3) << endl;  // 4 0
    return 0;
}`,
cx:`O(amount × number of coins) time, O(amount) space.`,
follow:[`Why does swapping the loops in countWays give a different answer? With sums outside, each order of coins is counted separately (permutations, LeetCode 377).`]},

{id:'knapsack',title:'0/1 Knapsack and Partition Equal Subset Sum',lc:416,pat:'DP',lvl:'Medium',star:1,
statement:`<p>(1) Classic 0/1 knapsack: given weights and values and a capacity W, take each item at most once and maximise the value. (2) Partition Equal Subset Sum: can the array be split into two parts with equal sums?</p>`,
ex:`wt [1,3,4,5], val [1,4,5,7], W=7 -> 9 (items with weights 3 and 4)
[1,5,11,5] -> true (11 = 1+5+5)
[1,2,3,5]  -> false`,
think:[`2D state: dp[i][w] = the best value using the first i items with capacity w. Either skip item i, dp[i−1][w], or take it, dp[i−1][w−wt] + val.`,`Row i only depends on row i−1, so use a 1D array and <b>loop w downwards</b>. Going down means dp[w−wt] still holds the previous row's value, so each item is used at most once. Looping upwards would reuse the item, which is the unbounded variant.`,`Partition: if the total is odd, return false. Otherwise ask whether some subset sums to total/2. That's a knapsack with boolean values.`],
code:`#include <bits/stdc++.h>
using namespace std;

int knapsack(const vector<int>& wt, const vector<int>& val, int W) {
    vector<int> dp(W + 1, 0);                    // dp[w] = best value with capacity w
    for (int i = 0; i < (int)wt.size(); i++)
        for (int w = W; w >= wt[i]; w--)         // DOWNWARD: item used once
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[W];
}

bool canPartition(const vector<int>& a) {
    int total = accumulate(a.begin(), a.end(), 0);
    if (total % 2) return false;                 // odd total: impossible
    int target = total / 2;
    vector<bool> can(target + 1, false);
    can[0] = true;                               // empty subset makes 0
    for (int x : a)
        for (int s = target; s >= x; s--)
            can[s] = can[s] || can[s - x];
    return can[target];
}

int main() {
    cout << knapsack({1,3,4,5}, {1,4,5,7}, 7) << endl;      // 9
    cout << boolalpha << canPartition({1,5,11,5}) << " "
         << canPartition({1,2,3,5}) << endl;                // true false
    return 0;
}`,
cx:`O(n × W) time, O(W) space. This is pseudo-polynomial: it depends on the value of W.`,
follow:[`Target Sum (+/− signs): it reduces to counting subsets with sum (total + target)/2.`,`Reconstruct the chosen items: keep the 2D table and walk back from dp[n][W].`]},

{id:'lis',title:'Longest Increasing Subsequence',lc:300,pat:'DP',lvl:'Medium',star:0,
statement:`<p>Return the length of the longest strictly increasing subsequence. A subsequence doesn't have to be contiguous.</p>`,
ex:`[10,9,2,5,3,7,101,18] -> 4 (2,3,7,101)`,
think:[`O(n²) DP: dp[i] = the LIS ending at i = 1 + max(dp[j]) over j &lt; i with a[j] &lt; a[i].`,`O(n log n): tails[k] = the smallest possible tail of an increasing subsequence of length k+1. For each x, find the first tail ≥ x with lower_bound and replace it, or append x if it's bigger than every tail.`,`tails is not the subsequence itself, only its length is right. Interviewers check that you know this.`],
dry:`x:    10   9   2   5    3    7     101      18
tails [10] [9] [2] [2,5] [2,3] [2,3,7] [2,3,7,101] [2,3,7,18]  -> 4`,
code:`#include <bits/stdc++.h>
using namespace std;

int lisQuadratic(const vector<int>& a) {
    int n = a.size(), best = 0;
    vector<int> dp(n, 1);                         // each element alone
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }
    return best;
}

int lisFast(const vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);  // first tail >= x
        if (it == tails.end()) tails.push_back(x);  // extends the longest
        else *it = x;                               // better (smaller) tail
    }
    return tails.size();
}

int main() {
    vector<int> a = {10,9,2,5,3,7,101,18};
    cout << lisQuadratic(a) << " " << lisFast(a) << endl;   // 4 4
    cout << lisFast({7,7,7}) << endl;                       // 1
    return 0;
}`,
cx:`O(n²) or O(n log n) time, O(n) space.`,
follow:[`Non-decreasing (duplicates allowed): use upper_bound instead.`,`Russian doll envelopes: sort by width ascending and height descending, then take the LIS of the heights.`]},

{id:'lcs',title:'Longest Common Subsequence',lc:1143,pat:'DP',lvl:'Medium',star:0,
statement:`<p>Return the length of the longest subsequence common to strings a and b.</p>`,
ex:`"abcde", "ace" -> 3
"abc", "def" -> 0`,
think:[`The state for two strings is dp[i][j] = the answer for the first i characters of a and the first j characters of b.`,`Compare the last characters. If they match: 1 + dp[i−1][j−1]. If not: drop one character from either string and take max(dp[i−1][j], dp[i][j−1]).`,`Row 0 and column 0 are 0 (empty prefixes). The answer is dp[n][m].`],
dry:`     ""  a  c  e
""    0  0  0  0
a     0  1  1  1
b     0  1  1  1
c     0  1  2  2
d     0  1  2  2
e     0  1  2  3   -> 3`,
code:`#include <bits/stdc++.h>
using namespace std;

int lcs(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;    // match
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);              // drop one
    return dp[n][m];
}

int main() {
    cout << lcs("abcde", "ace") << " " << lcs("abc", "def") << " "
         << lcs("AGGTAB", "GXTXAYB") << endl;   // 3 0 4
    return 0;
}`,
cx:`O(n·m) time. O(n·m) space, or O(min(n, m)) with two rows.`,
follow:[`Print the LCS: walk back from dp[n][m], moving diagonally on a match and towards the larger neighbour otherwise.`,`Longest palindromic subsequence = LCS(s, reverse(s)).`]},

{id:'edit',title:'Edit Distance',lc:72,pat:'DP',lvl:'Medium',star:1,
statement:`<p>Return the minimum number of insertions, deletions or replacements to turn word1 into word2.</p>`,
ex:`"horse" -> "ros" = 3 (replace h->r, delete r, delete e)
"intention" -> "execution" = 5`,
think:[`dp[i][j] = the edits needed to turn the first i characters of a into the first j characters of b.`,`Base cases: dp[i][0] = i (delete everything), dp[0][j] = j (insert everything).`,`If the last characters match: dp[i−1][j−1], no cost.`,`Otherwise, 1 + the minimum of: <b>delete</b> a[i], dp[i−1][j]; <b>insert</b> b[j], dp[i][j−1]; <b>replace</b>, dp[i−1][j−1].`],
dry:`      ""  r  o  s
""     0  1  2  3
h      1  1  2  3
o      2  2  1  2
r      3  2  2  2
s      4  3  3  2
e      5  4  4  3   -> 3`,
code:`#include <bits/stdc++.h>
using namespace std;

int minDistance(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    for (int i = 0; i <= n; i++) dp[i][0] = i;   // delete all
    for (int j = 0; j <= m; j++) dp[0][j] = j;   // insert all
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1];  // free
            else dp[i][j] = 1 + min({dp[i - 1][j],       // delete
                                     dp[i][j - 1],       // insert
                                     dp[i - 1][j - 1]}); // replace
        }
    return dp[n][m];
}

int main() {
    cout << minDistance("horse", "ros") << " "
         << minDistance("intention", "execution") << " "
         << minDistance("", "abc") << endl;   // 3 5 3
    return 0;
}`,
cx:`O(n·m) time and space. O(m) space with two rows.`,
follow:[`One Edit Distance: check whether the strings are exactly one edit apart, in O(n) without DP.`]},

{id:'wordbreak',title:'Word Break',lc:139,pat:'DP',lvl:'Medium',star:1,
statement:`<p>Can string s be split into a sequence of dictionary words? Words can be reused.</p>`,
ex:`"leetcode", [leet, code] -> true
"applepenapple", [apple, pen] -> true
"catsandog", [cats,dog,sand,and,cat] -> false`,
think:[`dp[i] = true if the prefix s[0..i) can be split.`,`dp[i] is true if some j &lt; i has dp[j] true and s[j..i) in the dictionary.`,`dp[0] = true for the empty prefix. The answer is dp[n].`,`Optimisation: only try lengths up to the longest word in the dictionary.`],
dry:`"leetcode": dp[0]=T, dp[4]: s[0..4)="leet" in dict -> T, dp[8]: dp[4] T and "code" in dict -> T`,
code:`#include <bits/stdc++.h>
using namespace std;

bool wordBreak(const string& s, const vector<string>& words) {
    unordered_set<string> dict(words.begin(), words.end());
    size_t maxLen = 0;
    for (auto& w : words) maxLen = max(maxLen, w.size());
    int n = s.size();
    vector<bool> dp(n + 1, false);
    dp[0] = true;                                       // empty prefix
    for (int i = 1; i <= n; i++)
        for (int j = i - 1; j >= 0 && i - j <= (int)maxLen; j--)
            if (dp[j] && dict.count(s.substr(j, i - j))) { dp[i] = true; break; }
    return dp[n];
}

int main() {
    cout << boolalpha
         << wordBreak("leetcode", {"leet","code"}) << " "
         << wordBreak("applepenapple", {"apple","pen"}) << " "
         << wordBreak("catsandog", {"cats","dog","sand","and","cat"}) << endl;  // true true false
    return 0;
}`,
cx:`O(n · L) checks, each a substring hash of O(L), where L is the longest word. O(n) space.`,
follow:[`Word Break II (return every sentence): memoised DFS that returns lists of sentences.`,`With a very large dictionary, use a trie and walk it from each j.`]},

{id:'gridpaths',title:'Unique Paths and Minimum Path Sum (grid DP)',lc:64,pat:'DP',lvl:'Medium',star:0,
statement:`<p>In a grid you can only move right or down. (1) Count the paths from the top-left to the bottom-right of an m×n grid. (2) Given costs, find the path with the minimum sum.</p>`,
ex:`unique paths 3x7 -> 28
min path [[1,3,1],[1,5,1],[4,2,1]] -> 7 (1→3→1→1→1)`,
think:[`You can only arrive at a cell from above or from the left. So paths[r][c] = paths[r−1][c] + paths[r][c−1], and cost[r][c] = grid[r][c] + min(above, left).`,`The first row and first column have only one way in.`,`One row of storage is enough: dp[c] += dp[c−1].`,`Unique paths also has a formula: C(m+n−2, m−1), choosing which of the moves go down.`],
code:`#include <bits/stdc++.h>
using namespace std;

long long uniquePaths(int m, int n) {
    vector<long long> dp(n, 1);              // first row: 1 way each
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            dp[c] += dp[c - 1];              // from above (old dp[c]) + from left
    return dp[n - 1];
}

int minPathSum(vector<vector<int>> g) {
    int R = g.size(), C = g[0].size();
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (r == 0 && c == 0) continue;
            int up   = r > 0 ? g[r - 1][c] : INT_MAX;
            int left = c > 0 ? g[r][c - 1] : INT_MAX;
            g[r][c] += min(up, left);        // cheapest way to arrive here
        }
    return g[R - 1][C - 1];
}

int main() {
    cout << uniquePaths(3, 7) << " " << uniquePaths(3, 2) << endl;   // 28 3
    cout << minPathSum({{1,3,1},{1,5,1},{4,2,1}}) << endl;           // 7
    return 0;
}`,
cx:`O(m·n) time, O(n) or in-place space.`,
follow:[`With obstacles: an obstacle cell gets 0 paths.`,`Maximal square of 1s: dp[r][c] = 1 + min(up, left, diagonal) when the cell is 1.`]},

{id:'lps',title:'Longest Palindromic Subsequence (interval DP)',lc:516,pat:'DP',lvl:'Medium',star:0,
statement:`<p>Return the length of the longest subsequence of s that is a palindrome.</p>`,
ex:`"bbbab" -> 4 ("bbbb")
"cbbd" -> 2`,
think:[`This is <b>interval DP</b>: dp[i][j] = the answer for the substring s[i..j].`,`If s[i] == s[j]: 2 + dp[i+1][j−1]. Otherwise: max(dp[i+1][j], dp[i][j−1]).`,`dp[i][i] = 1. The table must be filled from <b>shorter intervals to longer ones</b>, so loop i from n−1 down to 0 and j from i+1 up to n−1.`],
code:`#include <bits/stdc++.h>
using namespace std;

int longestPalindromeSubseq(const string& s) {
    int n = s.size();
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;                                   // single character
        for (int j = i + 1; j < n; j++) {
            if (s[i] == s[j]) dp[i][j] = 2 + dp[i + 1][j - 1];  // wrap both ends
            else dp[i][j] = max(dp[i + 1][j], dp[i][j - 1]);    // drop one end
        }
    }
    return dp[0][n - 1];
}

int main() {
    cout << longestPalindromeSubseq("bbbab") << " "
         << longestPalindromeSubseq("cbbd") << endl;   // 4 2
    return 0;
}`,
cx:`O(n²) time and space.`,
follow:[`Minimum insertions to make a string a palindrome = n − LPS.`,`Other interval DPs: matrix chain multiplication, burst balloons.`]}
);
