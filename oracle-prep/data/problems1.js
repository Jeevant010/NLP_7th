window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'zigzag',title:'Zigzag Conversion',lc:6,pat:'Strings & stack',lvl:'Medium',star:1,
statement:`<p>Write the string <code>s</code> in a zigzag pattern over <code>numRows</code> rows (down, then diagonally up, then down again…). Then read it row by row and return the result.</p>`,
ex:`Input:  s = "PAYPALISHIRING", numRows = 3
P   A   H   N
A P L S I I G
Y   I   R
Output: "PAHNAPLSIIGYIR"

Input:  s = "AB", numRows = 1   ->  "AB"`,
think:[`Don't build a 2D grid. All you need is <b>which row each character goes to</b>.`,
`The row index goes 0,1,2,1,0,1,2,1,0… It bounces between the top and bottom rows. Keep <code>row</code> and a direction <code>dir</code> (+1 going down, −1 going up).`,
`Append each character to <code>rows[row]</code>. Flip the direction when you reach row 0 or row numRows−1.`,
`<b>The base case your senior missed:</b> with numRows = 1, row 0 is both the top and the bottom. dir becomes −1 and the row goes negative, which crashes. Return s directly when numRows == 1 or numRows ≥ length.`,
`Join the rows. Each character is placed once: O(n).`],
dry:`s = "PAYPALI", numRows = 3
ch  row  dir-after   rows
P   0    +1          ["P", "", ""]
A   1    +1          ["P", "A", ""]
Y   2    -1          ["P", "A", "Y"]
P   1    -1          ["P", "AP", "Y"]
A   0    +1          ["PA", "AP", "Y"]
L   1    +1          ["PA", "APL", "Y"]
I   2    -1          ["PA", "APL", "YI"]
answer = "PA" + "APL" + "YI" = "PAAPLYI"`,
code:`#include <bits/stdc++.h>
using namespace std;

string convert(string s, int numRows) {
    // Guard: with one row (or more rows than characters) the zigzag is just s.
    // Without this, dir flips to -1 at row 0 and row becomes -1 -> crash.
    if (numRows == 1 || numRows >= (int)s.size()) return s;

    vector<string> rows(numRows);  // rows[i] collects the characters of row i
    int row = 0;                   // current row
    int dir = 1;                   // +1 = moving down, -1 = moving up

    for (char ch : s) {
        rows[row] += ch;                       // place character in its row
        if (row == 0) dir = 1;                 // hit the top: go down
        else if (row == numRows - 1) dir = -1; // hit the bottom: go up
        row += dir;                            // move to the next row
    }

    string result;
    for (const string& r : rows) result += r;  // read row by row
    return result;
}

int main() {
    cout << convert("PAYPALISHIRING", 3) << endl;  // PAHNAPLSIIGYIR
    cout << convert("PAYPALISHIRING", 4) << endl;  // PINALSIGYAHRPI
    cout << convert("AB", 1) << endl;              // AB
    return 0;
}`,
cx:`O(n) time. O(n) extra space for the rows (the output needs O(n) anyway).`,
edge:[`numRows = 1, which is the crash case`,`numRows ≥ s.length: each character gets its own row, so the answer is s`,`An empty string`],
follow:[`Can you do it without the rows array? Yes. Characters in row r sit at indices r + k·cycle, where cycle = 2·(numRows−1). Middle rows also have one extra character at k·cycle + cycle − r. That uses O(1) extra space.`,`What if you had to print the actual zigzag shape? Then build a grid of numRows × n and fill it with the same row/dir walk, moving one column right on each diagonal step.`]},

{id:'lvp',title:'Longest Valid Parentheses',lc:32,pat:'Strings & stack',lvl:'Hard',star:1,
statement:`<p>Given a string of only <code>'('</code> and <code>')'</code>, return the length of the longest contiguous substring that is a valid (well-formed) parentheses string.</p>`,
ex:`"(()"      -> 2    ("()")
")()())"   -> 4    ("()()")
""         -> 0`,
think:[`Brute force: check every substring for validity, O(n³), or O(n²) with a running counter. That's too slow for n = 3·10⁴.`,
`A valid run is broken only by an <b>unmatched</b> parenthesis. So track where the last unmatched position is. A stack of indices does this.`,
`Push −1 first as the "boundary before the current valid run". On '(' push its index. On ')' pop. If the stack is now empty, this ')' is unmatched, so push its index as the new boundary. Otherwise the current valid length is <code>i − stack.top()</code>.`,
`<b>O(1) space alternative:</b> count open and close going left to right. When they're equal you have a valid run of length 2·close. When close &gt; open, reset both to 0. This misses cases like "(()" where open never drops to equal close, so do a second pass right to left with the roles swapped.`,
`Present the stack version first because it's easier to explain, then mention the two-pass one as the space optimisation.`],
dry:`s = ")()())"     stack starts [-1]
i=0 ')' pop -> []    empty -> push 0          stack [0]
i=1 '(' push 1                               stack [0,1]
i=2 ')' pop -> [0]   len = 2-0 = 2  best=2
i=3 '(' push 3                               stack [0,3]
i=4 ')' pop -> [0]   len = 4-0 = 4  best=4
i=5 ')' pop -> []    empty -> push 5          stack [5]
answer 4`,
code:`#include <bits/stdc++.h>
using namespace std;

// Approach 1: stack of indices. O(n) time, O(n) space.
int longestValidStack(const string& s) {
    stack<int> st;
    st.push(-1);            // index just before the current valid run
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') {
            st.push(i);     // remember where this '(' is
        } else {
            st.pop();       // try to match this ')'
            if (st.empty()) {
                st.push(i); // unmatched ')': it becomes the new boundary
            } else {
                best = max(best, i - st.top());  // valid run ends at i
            }
        }
    }
    return best;
}

// Approach 2: two counters, two passes. O(n) time, O(1) space.
int longestValidCounters(const string& s) {
    int open = 0, close = 0, best = 0, n = s.size();
    // left -> right: too many ')' breaks the run
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') open++; else close++;
        if (open == close) best = max(best, 2 * close);
        else if (close > open) open = close = 0;
    }
    // right -> left: too many '(' breaks the run (catches "(()")
    open = close = 0;
    for (int i = n - 1; i >= 0; i--) {
        if (s[i] == '(') open++; else close++;
        if (open == close) best = max(best, 2 * open);
        else if (open > close) open = close = 0;
    }
    return best;
}

int main() {
    vector<string> tests = {"(()", ")()())", "", "()(()", "()(())"};
    for (const string& t : tests)
        cout << "\\"" << t << "\\" -> " << longestValidStack(t)
             << " " << longestValidCounters(t) << endl;
    // (() -> 2 2 | )()()) -> 4 4 | "" -> 0 0 | ()(() -> 2 2 | ()(()) -> 6 6
    return 0;
}`,
cx:`Stack: O(n) time and O(n) space. Counters: O(n) time and O(1) space.`,
edge:[`An empty string returns 0`,`All '(' or all ')' returns 0`,`"()(()" returns 2, not 4: the unmatched '(' in the middle breaks the run`],
follow:[`Explain why one pass isn't enough for the counter method. "(()" never reaches open == close going left to right.`,`DP version: dp[i] = length of the longest valid substring ending at i. If s[i]==')' and s[i−1]=='(', then dp[i] = dp[i−2] + 2. If s[i−1]==')' and s[i−dp[i−1]−1]=='(', then dp[i] = dp[i−1] + 2 + dp[i−dp[i−1]−2].`]},

{id:'validparen',title:'Valid Parentheses',lc:20,pat:'Strings & stack',lvl:'Easy',star:0,
statement:`<p>A string contains only <code>()[]{}</code>. It's valid if every opening bracket is closed by the same type, in the correct order. Return true or false.</p>`,
ex:`"()[]{}" -> true
"(]"     -> false
"([)]"   -> false
"{[]}"   -> true`,
think:[`The most recent unclosed bracket must be closed first: Last In, First Out, so use a <b>stack</b>.`,`Push opening brackets. On a closing bracket, the stack must be non-empty and its top must be the matching opener. Otherwise return false.`,`At the end the stack must be empty, or some brackets were never closed.`],
dry:`"{[]}"
{ push        stack {
[ push        stack {[
] top [ ok    stack {
} top { ok    stack (empty) -> true`,
code:`#include <bits/stdc++.h>
using namespace std;

bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);                       // opener: wait for its match
        } else {
            if (st.empty()) return false;     // closer with nothing open
            char top = st.top(); st.pop();
            // the closer must match the most recent opener
            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) return false;
        }
    }
    return st.empty();                        // leftovers were never closed
}

int main() {
    cout << boolalpha;
    cout << isValid("()[]{}") << " " << isValid("(]") << " "
         << isValid("([)]") << " " << isValid("{[]}") << " " << isValid("((") << endl;
    // true false false true false
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
edge:[`A string that starts with a closer`,`An odd length can be rejected immediately`,`Only openers, such as "(("`],
follow:[`With only one bracket type you can use a counter instead of a stack: O(1) space.`,`Return the minimum number of additions needed to make it valid: count the unmatched openers and closers.`]},

{id:'palin',title:'Longest Palindromic Substring',lc:5,pat:'Strings & stack',lvl:'Medium',star:1,
statement:`<p>Return the longest substring of <code>s</code> that reads the same forwards and backwards.</p>`,
ex:`"babad" -> "bab"  ("aba" is also fine)
"cbbd"  -> "bb"`,
think:[`Brute force: check all O(n²) substrings, each in O(n), giving O(n³).`,`Turn it around: every palindrome has a <b>centre</b>. Expand outwards from each centre while both ends match.`,`There are 2n−1 centres: each character (odd length) and each gap between characters (even length, like "bb").`,`Each expansion is O(n), so O(n²) total with O(1) space. Simple, and enough for an interview.`,`Mention that Manacher's algorithm does it in O(n), but you'd normally only be expected to know it exists.`],
dry:`s = "cbbd"
centre i=1 odd  ("b"): expand c|b? no             -> len 1
centre 1-2 even ("bb"): s[1]==s[2] yes, then s[0]=c vs s[3]=d no -> len 2
best = "bb"`,
code:`#include <bits/stdc++.h>
using namespace std;

// Expand while s[l] == s[r]; return the length of the palindrome found.
int expand(const string& s, int l, int r) {
    while (l >= 0 && r < (int)s.size() && s[l] == s[r]) { l--; r++; }
    return r - l - 1;   // l and r are one step past the palindrome
}

string longestPalindrome(const string& s) {
    if (s.empty()) return "";
    int start = 0, bestLen = 1;
    for (int i = 0; i < (int)s.size(); i++) {
        int odd  = expand(s, i, i);      // centre on the character
        int even = expand(s, i, i + 1);  // centre between i and i+1
        int len = max(odd, even);
        if (len > bestLen) {
            bestLen = len;
            start = i - (len - 1) / 2;   // works for both odd and even
        }
    }
    return s.substr(start, bestLen);
}

int main() {
    cout << longestPalindrome("babad") << endl;    // bab
    cout << longestPalindrome("cbbd") << endl;     // bb
    cout << longestPalindrome("forgeeksskeegfor") << endl;  // geeksskeeg
    return 0;
}`,
cx:`O(n²) time, O(1) space.`,
edge:[`A single character is its own palindrome`,`All characters the same, such as "aaaa"`,`Only even-length palindromes, such as "abba"`],
follow:[`The DP version: dp[i][j] = s[i]==s[j] && dp[i+1][j−1]. That's O(n²) time and O(n²) space, so it's worse than expanding.`,`Counting all palindromic substrings (LeetCode 647) uses the same expansion, adding 1 per successful step.`]},

{id:'atoi',title:'String to Integer (atoi)',lc:8,pat:'Strings & stack',lvl:'Medium',star:0,
statement:`<p>Convert a string to a 32-bit signed integer: skip leading spaces, read an optional sign, then read digits until a non-digit. Clamp to [−2³¹, 2³¹−1]. Return 0 if there are no digits.</p>`,
ex:`"42" -> 42      "   -42" -> -42      "4193 with words" -> 4193
"words 987" -> 0      "-91283472332" -> -2147483648`,
think:[`This problem tests <b>edge-case discipline</b>, not an algorithm. Interviewers love it for that reason.`,`Walk an index through 4 phases: spaces → sign → digits → stop.`,`Check for overflow <b>before</b> multiplying: if result &gt; (INT_MAX − digit) / 10, clamp. Or accumulate in a long long and clamp once it passes INT_MAX.`],
code:`#include <bits/stdc++.h>
using namespace std;

int myAtoi(const string& s) {
    int i = 0, n = s.size();
    while (i < n && s[i] == ' ') i++;                 // 1. skip spaces
    int sign = 1;
    if (i < n && (s[i] == '+' || s[i] == '-')) {      // 2. optional sign
        sign = (s[i] == '-') ? -1 : 1;
        i++;
    }
    long long result = 0;
    while (i < n && isdigit((unsigned char)s[i])) {   // 3. digits
        result = result * 10 + (s[i] - '0');
        // 4. clamp as soon as we pass the 32-bit range
        if (sign * result > INT_MAX) return INT_MAX;
        if (sign * result < INT_MIN) return INT_MIN;
        i++;
    }
    return (int)(sign * result);
}

int main() {
    vector<string> t = {"42", "   -42", "4193 with words", "words 987",
                        "-91283472332", "+1", "+-12", ""};
    for (auto& x : t) cout << myAtoi(x) << " ";
    cout << endl;  // 42 -42 4193 0 -2147483648 1 0 0
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`An empty string, or only spaces`,`"+-12" returns 0 because only one sign is allowed`,`Overflow in both directions`,`Leading zeros, such as "0032" → 32`],
follow:[`Why use a long long? The result can briefly exceed the int range before you check it. Without one, check result &gt; (INT_MAX − d)/10 before multiplying.`]},

{id:'decode',title:'Decode String',lc:394,pat:'Strings & stack',lvl:'Medium',star:0,
statement:`<p>Decode strings like <code>k[encoded]</code>, meaning the encoded part repeated k times. Brackets can be nested.</p>`,
ex:`"3[a]2[bc]"   -> "aaabcbc"
"3[a2[c]]"    -> "accaccacc"
"2[abc]3[cd]ef" -> "abcabccdcdcdef"`,
think:[`Nesting means you must <b>pause</b> the outer string while you build the inner one. That's what a stack is for.`,`Keep <code>cur</code> (the string being built) and <code>num</code> (the number being read).`,`On '[': push (cur, num), then reset both. On ']': pop (prev, k) and set cur = prev + cur repeated k times.`,`Digits can have more than one character ("12[a]"), so build num = num·10 + d.`],
dry:`"3[a2[c]]"
'3' num=3
'[' push ("",3)  cur="" num=0
'a' cur="a"
'2' num=2
'[' push ("a",2) cur="" num=0
'c' cur="c"
']' pop ("a",2) cur = "a"+"cc" = "acc"
']' pop ("",3)  cur = "" + "acc"x3 = "accaccacc"`,
code:`#include <bits/stdc++.h>
using namespace std;

string decodeString(const string& s) {
    stack<pair<string,int>> st;   // (string before '[', repeat count)
    string cur;
    int num = 0;
    for (char c : s) {
        if (isdigit((unsigned char)c)) {
            num = num * 10 + (c - '0');         // multi-digit counts
        } else if (c == '[') {
            st.push({cur, num});                // save the outer context
            cur = ""; num = 0;                  // start the inner string
        } else if (c == ']') {
            auto [prev, k] = st.top(); st.pop();
            string rep;
            for (int i = 0; i < k; i++) rep += cur;
            cur = prev + rep;                   // attach to the outer string
        } else {
            cur += c;                           // normal letter
        }
    }
    return cur;
}

int main() {
    cout << decodeString("3[a]2[bc]") << endl;      // aaabcbc
    cout << decodeString("3[a2[c]]") << endl;       // accaccacc
    cout << decodeString("2[abc]3[cd]ef") << endl;  // abcabccdcdcdef
    cout << decodeString("10[x]") << endl;          // xxxxxxxxxx
    return 0;
}`,
cx:`O(output length) time, O(nesting depth + output) space.`,
edge:[`Multi-digit counts such as "10[x]"`,`Letters outside any brackets`,`Deep nesting`],
follow:[`The recursive version: a function parses until it reaches ']' and returns the decoded part along with the index. Same idea, but it uses the call stack.`]},

{id:'minstack',title:'Min Stack',lc:155,pat:'Strings & stack',lvl:'Medium',star:1,
statement:`<p>Design a stack that supports <code>push</code>, <code>pop</code>, <code>top</code> and <code>getMin</code>, all in O(1).</p>`,
ex:`push(-2) push(0) push(-3)
getMin() -> -3
pop()
top()    -> 0
getMin() -> -2`,
think:[`The trouble is that after a pop, the minimum may change. You need to know what the minimum was at <b>every depth</b> of the stack.`,`Store a pair (value, minimum so far) in each slot. The minimum of a slot is min(value, minimum of the slot below).`,`Every operation then just reads the top. Space is 2n, which is fine.`,`Space optimisation: keep a second stack that only gets a push when a value is ≤ the current minimum.`],
code:`#include <bits/stdc++.h>
using namespace std;

class MinStack {
    // each element remembers the minimum of itself and everything below it
    stack<pair<int,int>> st;   // (value, minSoFar)
public:
    void push(int val) {
        int m = st.empty() ? val : min(val, st.top().second);
        st.push({val, m});
    }
    void pop()    { st.pop(); }
    int  top()    { return st.top().first; }
    int  getMin() { return st.top().second; }
};

int main() {
    MinStack ms;
    ms.push(-2); ms.push(0); ms.push(-3);
    cout << ms.getMin() << endl;   // -3
    ms.pop();
    cout << ms.top() << endl;      // 0
    cout << ms.getMin() << endl;   // -2
    return 0;
}`,
cx:`O(1) for every operation, O(n) space.`,
edge:[`Pushing duplicates of the minimum: the second-stack version must push when the value is ≤ the minimum, not just &lt;`],
follow:[`O(1) extra space trick: store 2·val − min when a new minimum arrives and decode it on pop. Mention it, and also mention the overflow risk.`,`A Max Stack also needs popMax, which needs a balanced tree or a heap with lazy deletion.`]},

{id:'dailytemp',title:'Daily Temperatures (monotonic stack)',lc:739,pat:'Strings & stack',lvl:'Medium',star:0,
statement:`<p>For each day, return how many days you'd have to wait for a warmer temperature, or 0 if there's none.</p>`,
ex:`[73,74,75,71,69,72,76,73] -> [1,1,4,2,1,1,0,0]`,
think:[`Brute force: for each day, scan forward. That's O(n²).`,`The insight: a day is waiting for its answer until a warmer day arrives. Keep the waiting days on a stack, so their temperatures are <b>decreasing</b> from bottom to top.`,`When today is warmer than the top of the stack, today is that day's answer. Pop it, record the distance, and repeat. Then push today.`,`Each index is pushed and popped at most once: O(n). This pattern answers every "next greater element" question.`],
dry:`temps 73 74 75 71 69 72 76
i=0 push 0                 stack [0]
i=1 74>73 ans[0]=1  push 1 stack [1]
i=2 75>74 ans[1]=1  push 2 stack [2]
i=3 71 push                stack [2,3]
i=4 69 push                stack [2,3,4]
i=5 72>69 ans[4]=1; 72>71 ans[3]=2; 72<75 stop; push stack [2,5]
i=6 76>72 ans[5]=1; 76>75 ans[2]=4; push       stack [6]`,
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> dailyTemperatures(const vector<int>& t) {
    int n = t.size();
    vector<int> ans(n, 0);
    stack<int> st;   // indices of days still waiting; temps decreasing upward
    for (int i = 0; i < n; i++) {
        // today resolves every colder day on top of the stack
        while (!st.empty() && t[st.top()] < t[i]) {
            ans[st.top()] = i - st.top();
            st.pop();
        }
        st.push(i);  // today now waits for its own warmer day
    }
    return ans;      // days left on the stack keep 0
}

int main() {
    for (int x : dailyTemperatures({73,74,75,71,69,72,76,73})) cout << x << " ";
    cout << endl;    // 1 1 4 2 1 1 0 0
    return 0;
}`,
cx:`O(n) time (each index is pushed and popped once), O(n) space.`,
follow:[`Next greater element in a circular array: loop i from 0 to 2n−1 and use i % n.`,`Largest Rectangle in Histogram uses the same stack, but with increasing heights. When a bar is popped, its width runs from the new top + 1 to i − 1.`]}
);
