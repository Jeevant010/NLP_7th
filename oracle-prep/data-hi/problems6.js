window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'dpintro',title:'DP from Scratch: Recursion → Memo → Table (House Robber)',lc:198,pat:'DP',lvl:'Medium',star:1,
statement:`<p>Row mein gharon mein paise hain; do adjacent ghar ek saath nahi loot sakte. Max kitna loot sakte ho? Isi se har DP ka 3-step template seekho.</p>`,
ex:`[2,7,9,3,1] -> 12 (2 + 9 + 1)`,
think:[`<b>Step 1 (Recursion):</b> Ghar <code>i</code> pe 2 choices: skip (<code>f(i+1)</code>) ya rob (<code>a[i] + f(i+2)</code>).`,
`<b>Step 2 (Memo):</b> <code>f(2)</code> baar-baar compute ho raha hai -> <code>memo[i]</code> mein save karo (O(n)).`,
`<b>Step 3 (Space-optimised Table):</b> Sirf pichhle 2 states chahiye -> 2 variables <code>prev2, prev1</code> se O(1) space! Interview mein code se pehle <b>State, Transition, Base case, Answer</b> bolna.`],
code:`#include <bits/stdc++.h>
using namespace std;

int rob(const vector<int>& a) {
    int prev2 = 0, prev1 = 0;
    for (int x : a) {
        int cur = max(prev1, prev2 + x);
        prev2 = prev1; prev1 = cur;
    }
    return prev1;
}

int main() {
    cout << rob({2,7,9,3,1}) << " " << rob({1,2,3,1}) << endl; // 12 4
    return 0;
}`,
cx:`O(n) time, O(1) space.`},

{id:'coins',title:'Coin Change: Min Coins (322) & Number of Ways (518)',lc:322,pat:'DP',lvl:'Medium',star:1,
statement:`<p>(1) Minimum kitne coins se <code>amount</code> banega (ya -1). (2) Kitne combinations (ways) hain? Har coin unlimited baar use ho sakta hai.</p>`,
ex:`coins=[1,2,5], amount=11 -> min 3 | amount=5 -> 4 ways`,
think:[`Greedy fail hota hai: coins=[1,3,4], amount=6 -> greedy 4+1+1=3 deta hai, par optimal 3+3=2 hai! Yeh example interviewer ko bolna.`,
`<b>Min coins:</b> <code>dp[s] = min(dp[s], dp[s-c] + 1)</code>.`,
`<b>Number of ways (Combinations):</b> <b>Coins wala loop BAHAR rakho</b> aur sum loop andar (upward) — warna {1,2} aur {2,1} alag count ho jayenge (permutations)!`],
code:`#include <bits/stdc++.h>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    const int INF = 1e9;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int s = 1; s <= amount; s++)
        for (int c : coins)
            if (c <= s && dp[s - c] != INF)
                dp[s] = min(dp[s], dp[s - c] + 1);
    return dp[amount] == INF ? -1 : dp[amount];
}

long long countWays(const vector<int>& coins, int amount) {
    vector<long long> ways(amount + 1, 0);
    ways[0] = 1;
    for (int c : coins)
        for (int s = c; s <= amount; s++)
            ways[s] += ways[s - c];
    return ways[amount];
}

int main() {
    cout << coinChange({1,2,5}, 11) << " " << countWays({1,2,5}, 5) << endl; // 3 4
    return 0;
}`,
cx:`O(amount · #coins) time, O(amount) space.`},

{id:'knapsack',title:'0/1 Knapsack & Partition Equal Subset Sum',lc:416,pat:'DP',lvl:'Medium',star:1,
statement:`<p>(1) 0/1 Knapsack: har item max 1 baar leke W capacity mein max value. (2) Array ko 2 equal-sum subsets mein baant sakte hain kya?</p>`,
ex:`[1,5,11,5] -> true (11 = 1+5+5)`,
think:[`1D DP mein <b>w / s wala loop DOWNWARD</b> chalao (<code>W</code> se <code>wt[i]</code> tak) taaki ek item usi round mein dobara use na ho! (Upward loop unbounded knapsack ban jata hai).`,
`Partition: agar total odd hai toh false; warna target = total/2 subset sum check karo.`],
code:`#include <bits/stdc++.h>
using namespace std;

int knapsack(const vector<int>& wt, const vector<int>& val, int W) {
    vector<int> dp(W + 1, 0);
    for (int i = 0; i < (int)wt.size(); i++)
        for (int w = W; w >= wt[i]; w--)
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[W];
}

bool canPartition(const vector<int>& a) {
    int total = accumulate(a.begin(), a.end(), 0);
    if (total % 2) return false;
    int t = total / 2;
    vector<bool> can(t + 1, false); can[0] = true;
    for (int x : a) for (int s = t; s >= x; s--) can[s] = can[s] || can[s - x];
    return can[t];
}

int main() {
    cout << knapsack({1,3,4,5}, {1,4,5,7}, 7) << " " << boolalpha << canPartition({1,5,11,5}) << endl; // 9 true
    return 0;
}`,
cx:`O(n · W) time, O(W) space.`},

{id:'lis',title:'Longest Increasing Subsequence',lc:300,pat:'DP',lvl:'Medium',star:0,
statement:`<p>Strictly increasing subsequence ki max length nikalo.</p>`,
ex:`[10,9,2,5,3,7,101,18] -> 4 (2,3,7,101)`,
think:[`O(n²) DP ke baad interviewer O(n log n) puchhega: <code>tails[k]</code> = length k+1 wali LIS ka smallest possible end element. Har <code>x</code> ke liye <code>lower_bound</code> se pehla ≥ x replace karo, ya end mein push karo. (Note: <code>tails</code> actual subsequence nahi, sirf uski length exact deta hai!)`],
code:`#include <bits/stdc++.h>
using namespace std;

int lengthOfLIS(const vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}

int main() {
    cout << lengthOfLIS({10,9,2,5,3,7,101,18}) << endl; // 4
    return 0;
}`,
cx:`O(n log n) time, O(n) space.`},

{id:'lcs',title:'Longest Common Subsequence',lc:1143,pat:'DP',lvl:'Medium',star:0,
statement:`<p>Do strings a aur b ke beech sabse lambe common subsequence ki length nikalo.</p>`,
ex:`"abcde", "ace" -> 3`,
think:[`<code>dp[i][j]</code> = a ke pehle i aur b ke pehle j chars ka LCS. Match ho toh <code>1 + dp[i-1][j-1]</code>, warna <code>max(dp[i-1][j], dp[i][j-1])</code>.`],
code:`#include <bits/stdc++.h>
using namespace std;

int lcs(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] + 1 : max(dp[i-1][j], dp[i][j-1]);
    return dp[n][m];
}

int main() {
    cout << lcs("abcde", "ace") << endl; // 3
    return 0;
}`,
cx:`O(n·m) time & space (2 rows se O(min(n,m)) space).`},

{id:'edit',title:'Edit Distance',lc:72,pat:'DP',lvl:'Medium',star:1,
statement:`<p>word1 ko word2 mein badalne ke minimum insert, delete, replace operations nikalo.</p>`,
ex:`"horse" -> "ros" = 3`,
think:[`Base cases: <code>dp[i][0] = i</code>, <code>dp[0][j] = j</code>. Match ho toh <code>dp[i-1][j-1]</code>, warna <code>1 + min({delete: dp[i-1][j], insert: dp[i][j-1], replace: dp[i-1][j-1]})</code>.`],
code:`#include <bits/stdc++.h>
using namespace std;

int minDistance(const string& a, const string& b) {
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    for (int i = 0; i <= n; i++) dp[i][0] = i;
    for (int j = 0; j <= m; j++) dp[0][j] = j;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] : 1 + min({dp[i-1][j], dp[i][j-1], dp[i-1][j-1]});
    return dp[n][m];
}

int main() {
    cout << minDistance("horse", "ros") << " " << minDistance("intention", "execution") << endl; // 3 5
    return 0;
}`,
cx:`O(n·m) time & space.`},

{id:'wordbreak',title:'Word Break',lc:139,pat:'DP',lvl:'Medium',star:1,
statement:`<p>Kya string s ko dictionary words ke sequence mein split kiya ja sakta hai?</p>`,
ex:`"leetcode", ["leet","code"] -> true`,
think:[`<code>dp[i] = true</code> agar prefix <code>s[0..i)</code> break ho sakta hai. <code>dp[0] = true</code>. Check <code>j</code> from <code>i-1</code> down up to <code>maxLen</code>.`],
code:`#include <bits/stdc++.h>
using namespace std;

bool wordBreak(const string& s, const vector<string>& words) {
    unordered_set<string> dict(words.begin(), words.end());
    size_t maxL = 0; for (auto& w : words) maxL = max(maxL, w.size());
    int n = s.size();
    vector<bool> dp(n + 1, false); dp[0] = true;
    for (int i = 1; i <= n; i++)
        for (int j = i - 1; j >= 0 && i - j <= (int)maxL; j--)
            if (dp[j] && dict.count(s.substr(j, i - j))) { dp[i] = true; break; }
    return dp[n];
}

int main() {
    cout << boolalpha << wordBreak("leetcode", {"leet","code"}) << " "
         << wordBreak("catsandog", {"cats","dog","sand","and","cat"}) << endl; // true false
    return 0;
}`,
cx:`O(n · L²) time, O(n) space.`},

{id:'gridpaths',title:'Unique Paths & Minimum Path Sum (Grid DP)',lc:64,pat:'DP',lvl:'Medium',star:0,
statement:`<p>Sirf right ya down ja sakte ho: (1) m×n grid mein total unique paths, aur (2) minimum cost path sum nikalo.</p>`,
ex:`uniquePaths(3,7)=28 | minPathSum([[1,3,1],[1,5,1],[4,2,1]])=7`,
think:[`Har cell mein ya upar se aate hain ya left se -> <code>dp[c] += dp[c-1]</code> (1D row space mein ho jata hai!).`],
code:`#include <bits/stdc++.h>
using namespace std;

long long uniquePaths(int m, int n) {
    vector<long long> dp(n, 1);
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++) dp[c] += dp[c - 1];
    return dp[n - 1];
}

int minPathSum(vector<vector<int>> g) {
    int R = g.size(), C = g[0].size();
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (r == 0 && c == 0) continue;
            g[r][c] += min(r > 0 ? g[r-1][c] : INT_MAX, c > 0 ? g[r][c-1] : INT_MAX);
        }
    return g[R-1][C-1];
}

int main() {
    cout << uniquePaths(3, 7) << " " << minPathSum({{1,3,1},{1,5,1},{4,2,1}}) << endl; // 28 7
    return 0;
}`,
cx:`O(m·n) time, O(n) / in-place space.`},

{id:'lps',title:'Longest Palindromic Subsequence (Interval DP)',lc:516,pat:'DP',lvl:'Medium',star:0,
statement:`<p>String s ke sabse lambe palindromic subsequence ki length nikalo.</p>`,
ex:`"bbbab" -> 4 ("bbbb")`,
think:[`Interval DP: chhote intervals se bade intervals bharo (<code>i</code> from n-1 down to 0, <code>j</code> from i+1 up to n-1). Ya seedha <code>LCS(s, reverse(s))</code> nikal lo!`],
code:`#include <bits/stdc++.h>
using namespace std;

int longestPalindromeSubseq(const string& s) {
    int n = s.size();
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (int j = i + 1; j < n; j++)
            dp[i][j] = (s[i] == s[j]) ? 2 + dp[i+1][j-1] : max(dp[i+1][j], dp[i][j-1]);
    }
    return dp[0][n-1];
}

int main() {
    cout << longestPalindromeSubseq("bbbab") << " " << longestPalindromeSubseq("cbbd") << endl; // 4 2
    return 0;
}`,
cx:`O(n²) time and space.`}
);
