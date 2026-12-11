window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'zigzag',title:'Zigzag Conversion',lc:6,pat:'Strings & stack',lvl:'Medium',star:1,pdf:1,
statement:`<p>String <code>s</code> ko <code>numRows</code> rows mein zigzag pattern (neeche, phir diagonal upar, phir neeche…) mein likho, aur phir row-by-row padh ke final string return karo.</p>`,
ex:`Input:  s = "PAYPALISHIRING", numRows = 3
P   A   H   N
A P L S I I G
Y   I   R
Output: "PAHNAPLSIIGYIR"

Input:  s = "AB", numRows = 1   ->  "AB"`,
think:[`2D matrix mat banao — sirf yeh track karo ki <b>kaun sa character kis row mein jayega</b>.`,
`Row index 0, 1, 2, 1, 0, 1, 2… bounce karta hai. Ek <code>row</code> aur direction <code>dir</code> (+1 neeche, −1 upar) rakho.`,
`Har character ko <code>rows[row]</code> mein append karo. Jab row 0 pe ho toh dir = +1, jab row numRows−1 pe ho toh dir = −1 kar do.`,
`<b>Base case jo senior ne miss kiya tha:</b> agar <code>numRows == 1</code> ho, toh row 0 hi top bhi hai aur bottom bhi! Bina guard ke dir −1 ho jayega aur <code>row = -1</code> access karne pe crash hoga. Isliye shuru mein hi <code>if (numRows == 1 || numRows >= (int)s.size()) return s;</code> likho.`,
`End mein saari rows ko jod do. Har char ek baar touch hota hai: O(n).`],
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
    // Guard: 1 row ya string length se zyada rows mein zigzag = s hi hota hai
    if (numRows == 1 || numRows >= (int)s.size()) return s;

    vector<string> rows(numRows);
    int row = 0, dir = 1;

    for (char ch : s) {
        rows[row] += ch;
        if (row == 0) dir = 1;                 // top hit -> neeche jao
        else if (row == numRows - 1) dir = -1; // bottom hit -> upar jao
        row += dir;
    }

    string result;
    for (const string& r : rows) result += r;
    return result;
}

int main() {
    cout << convert("PAYPALISHIRING", 3) << endl;  // PAHNAPLSIIGYIR
    cout << convert("PAYPALISHIRING", 4) << endl;  // PINALSIGYAHRPI
    cout << convert("AB", 1) << endl;              // AB
    return 0;
}`,
cx:`O(n) time, O(n) space (output rows store karne ke liye).`,
edge:[`numRows = 1 (crash case — sabse pehle guard lagao!)`,`numRows ≥ s.length (seedha s return karo)`,`Empty string ""`],
follow:[`Bina rows array ke O(1) extra space mein: row r ke characters har cycle = 2·(numRows−1) ke baad k·cycle + r pe aate hain; middle rows mein extra character k·cycle + cycle − r pe hota hai.`,`Agar actual zigzag shape print karni ho toh numRows × n grid bana ke same row/dir walk mein column++ karte jao.`]},

{id:'lvp',title:'Longest Valid Parentheses',lc:32,pat:'Strings & stack',lvl:'Hard',star:1,pdf:1,
statement:`<p>Sirf <code>'('</code> aur <code>')'</code> wali string di hai. Sabse lambi <b>contiguous valid parentheses substring</b> ki length return karo.</p>`,
ex:`"(()"      -> 2    ("()")
")()())"   -> 4    ("()()")
""         -> 0`,
think:[`Brute force: har substring check karo O(n³) ya running counter se O(n²) — n = 3·10⁴ pe TLE dega.`,
`Valid run tabhi toot-ta hai jab koi <b>unmatched</b> bracket aa jaye. Toh humein last unmatched position ka index track karna hai — iske liye <b>index stack</b> best hai.`,
`Stack mein pehle <code>-1</code> daalo (boundary). Jab <code>'('</code> mile toh index push karo. Jab <code>')'</code> mile toh pop karo. Agar pop ke baad stack empty ho gaya, matlab yeh <code>')'</code> unmatched hai, toh iska index <code>i</code> push kar do nayi boundary banake. Warna current valid length = <code>i - st.top()</code>.`,
`<b>O(1) space trick (interview bonus):</b> left→right open aur close gino. Jab <code>open == close</code> ho toh <code>2 * close</code> update karo; jab <code>close > open</code> ho dono 0 reset. Par <code>"(()"</code> mein open kabhi close ke barabar nahi hota, isliye right→left ek aur pass chalao (<code>open > close</code> pe reset).`,
`Interview mein pehle stack approach explain karo (clear hai), phir O(1) space two-pass batao.`],
dry:`s = ")()())"     stack = [-1]
i=0 ')' pop -> []    empty -> push 0          stack [0]
i=1 '(' push 1                               stack [0,1]
i=2 ')' pop -> [0]   len = 2-0 = 2  best=2
i=3 '(' push 3                               stack [0,3]
i=4 ')' pop -> [0]   len = 4-0 = 4  best=4
i=5 ')' pop -> []    empty -> push 5          stack [5]
answer = 4`,
code:`#include <bits/stdc++.h>
using namespace std;

// Approach 1: Index stack (O(n) time, O(n) space)
int longestValidStack(const string& s) {
    stack<int> st;
    st.push(-1);            // boundary just before valid run
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') {
            st.push(i);
        } else {
            st.pop();
            if (st.empty()) {
                st.push(i); // unmatched ')': nayi boundary
            } else {
                best = max(best, i - st.top());
            }
        }
    }
    return best;
}

// Approach 2: Two counters, two passes (O(n) time, O(1) space)
int longestValidCounters(const string& s) {
    int open = 0, close = 0, best = 0, n = s.size();
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') open++; else close++;
        if (open == close) best = max(best, 2 * close);
        else if (close > open) open = close = 0;
    }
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
    return 0;
}`,
cx:`Stack: O(n) time, O(n) space. Counters: O(n) time, O(1) space.`,
edge:[`Empty string -> 0`,`Sirf '(' ya sirf ')' -> 0`,`"()(()" -> 2 aana chahiye (4 nahi, kyunki beech ka '(' unmatched hai)`],
follow:[`Counter method mein 2 passes kyun chahiye? Kyunki left→right mein "(()" kabhi open == close pe nahi pahunchta.`,`DP version: dp[i] = i pe end hone wali valid length. Agar s[i]==')' && s[i-1]=='(' toh dp[i] = (i>=2 ? dp[i-2] : 0) + 2. Agar s[i-1]==')', check j = i - dp[i-1] - 1; agar j>=0 && s[j]=='(' toh dp[i] = dp[i-1] + 2 + (j>=1 ? dp[j-1] : 0).`]},

{id:'groupanagrams',title:'Group Anagrams',lc:49,pat:'Strings & stack',lvl:'Medium',star:1,pdf:1,
statement:`<p>Strings ka ek array diya hai. Jo strings ek dusre ke <b>anagrams</b> hain (same characters, different order), unhe ek saath groups mein return karo.</p>`,
ex:`Input:  ["eat","tea","tan","ate","nat","bat"]
Output: [["bat"],["nat","tan"],["ate","eat","tea"]]`,
think:[`<b>PDF Round 2 exact question!</b> Anagram check karne ka matlab hai dono strings ka character bag same hai.`,
`<b>Approach 1 (Simple & Clean):</b> Har string ki sorted copy ko HashMap key bana lo. "eat", "tea", "ate" sab sort hoke <code>"aet"</code> ban jayenge — same bucket mein chale jayenge! Time: O(N · K log K), jahan N strings hain aur max length K hai.`,
`<b>Approach 2 (Optimal O(N · K), no sorting!):</b> Sirf lowercase 'a'–'z' hain toh 26-size frequency count se ek unique key bana lo, jaise <code>"1#0#0#...#1#..."</code> (delimiter '#' zaroori hai taaki count 1 aur 11 mix na ho jayein!).`,
`Interview mein dono batao: pehle sorting key (2 minute mein bug-free code likhta hai), phir jab interviewer bole "can you avoid sorting?", tab frequency key likh do.`],
dry:`["eat","tea","tan","ate"]
"eat" -> key "aet" -> map["aet"] = ["eat"]
"tea" -> key "aet" -> map["aet"] = ["eat","tea"]
"tan" -> key "ant" -> map["ant"] = ["tan"]
"ate" -> key "aet" -> map["aet"] = ["eat","tea","ate"]`,
code:`#include <bits/stdc++.h>
using namespace std;

// Approach 1: Sorted key — O(N * K log K)
vector<vector<string>> groupAnagramsSort(const vector<string>& strs) {
    unordered_map<string, vector<string>> mp;
    for (const string& s : strs) {
        string key = s;
        sort(key.begin(), key.end());
        mp[key].push_back(s);
    }
    vector<vector<string>> res;
    for (auto& [k, grp] : mp) res.push_back(move(grp));
    return res;
}

// Approach 2: Frequency signature key — O(N * K)
vector<vector<string>> groupAnagramsFreq(const vector<string>& strs) {
    unordered_map<string, vector<string>> mp;
    for (const string& s : strs) {
        int cnt[26] = {0};
        for (char c : s) cnt[c - 'a']++;
        string key;
        for (int i = 0; i < 26; i++) {
            key += to_string(cnt[i]) + '#'; // '#' prevents "1"+"11" == "11"+"1" collision
        }
        mp[key].push_back(s);
    }
    vector<vector<string>> res;
    for (auto& [k, grp] : mp) res.push_back(move(grp));
    return res;
}

int main() {
    auto res = groupAnagramsFreq({"eat","tea","tan","ate","nat","bat"});
    for (auto& g : res) {
        cout << "[ ";
        for (auto& w : g) cout << w << " ";
        cout << "] ";
    }
    cout << endl;
    return 0;
}`,
cx:`Sorting key: O(N · K log K) time. Frequency key: O(N · (K + 26)) = O(N · K) time, O(N · K) space.`,
edge:[`Empty strings [""] -> [[""]]`,`Single character strings`,`Upper/lowercase ya Unicode aaye toh sort approach ya unordered_map<char,int> use karna padega`],
follow:[`Key string mein '#' kyun lagaya? Warna count [1, 11] aur [11, 1] dono "111" ban jayenge!`,`Valid Anagram (LC 242): sirf ek 26-size array mein ek string ke liye ++ aur dusri ke liye -- karo.`]},

{id:'validparen',title:'Valid Parentheses',lc:20,pat:'Strings & stack',lvl:'Easy',star:0,
statement:`<p>String mein sirf <code>()[]{}</code> hain. Check karo ki har opening bracket sahi type aur sahi order mein close hua hai ya nahi.</p>`,
ex:`"()[]{}" -> true   "(]" -> false   "([)]" -> false   "{[]}" -> true`,
think:[`Jo bracket sabse aakhri mein khula hai, woh sabse pehle close hona chahiye (LIFO) -> <b>Stack</b>.`,
`Opener mile toh stack mein daalo. Closer mile toh check karo stack empty toh nahi, aur top pe matching opener hai ya nahi.`,
`End mein stack empty hona zaroori hai — warna kuch brackets unclosed reh gaye.`],
dry:`"{[]}" -> push '{' -> push '[' -> ']' matches '[' -> '}' matches '{' -> stack empty -> true`,
code:`#include <bits/stdc++.h>
using namespace std;

bool isValid(const string& s) {
    if (s.size() % 2 == 1) return false; // odd length kabhi valid nahi ho sakti
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}

int main() {
    cout << boolalpha << isValid("()[]{}") << " " << isValid("(]") << " "
         << isValid("([)]") << " " << isValid("{[]}") << " " << isValid("((") << endl;
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
edge:[`Odd length string pehle hi reject kar do`,`Closer se start hone wali string`,`Sirf openers "(("`],
follow:[`Ek hi bracket type ho toh stack ki zaroorat nahi — sirf ek int counter O(1) space mein kaam karega.`,`Minimum additions to make valid (LC 921): unmatched openers + unmatched closers gino.`]},

{id:'palin',title:'Longest Palindromic Substring',lc:5,pat:'Strings & stack',lvl:'Medium',star:1,
statement:`<p>String <code>s</code> ki sabse lambi palindromic substring return karo.</p>`,
ex:`"babad" -> "bab" ("aba" bhi valid)    "cbbd" -> "bb"`,
think:[`Brute force: saare O(n²) substrings check karna = O(n³).`,
`Ulda socho: har palindrome ka ek <b>centre</b> hota hai. Har centre se bahar ki taraf expand karo jab tak <code>s[l] == s[r]</code>.`,
`Total <code>2n - 1</code> centres hote hain: n single chars (odd length palindrome) aur n-1 pairs between chars (even length, jaise "bb").`,
`Har expansion O(n) hai, toh total O(n²) time aur <b>O(1) extra space</b> — interview ke liye best aur clean!`,
`Mention kar sakte ho ki Manacher's algorithm O(n) mein karta hai, par interview mein expand-around-centre hi expected hota hai.`],
dry:`s = "cbbd"
i=1 odd ("b"): len=1
i=1..2 even ("bb"): s[1]==s[2] yes, s[0]='c' != s[3]='d' -> len=2 -> "bb"`,
code:`#include <bits/stdc++.h>
using namespace std;

int expand(const string& s, int l, int r) {
    while (l >= 0 && r < (int)s.size() && s[l] == s[r]) { l--; r++; }
    return r - l - 1;
}

string longestPalindrome(const string& s) {
    if (s.empty()) return "";
    int start = 0, bestLen = 1;
    for (int i = 0; i < (int)s.size(); i++) {
        int len = max(expand(s, i, i), expand(s, i, i + 1));
        if (len > bestLen) {
            bestLen = len;
            start = i - (len - 1) / 2; // odd aur even dono pe exact kaam karta hai
        }
    }
    return s.substr(start, bestLen);
}

int main() {
    cout << longestPalindrome("babad") << endl;
    cout << longestPalindrome("cbbd") << endl;
    cout << longestPalindrome("forgeeksskeegfor") << endl;
    return 0;
}`,
cx:`O(n²) time, O(1) space.`,
edge:[`Single character -> wahi return`,`Sab same chars "aaaa"`,`Even length palindrome "abba"`],
follow:[`DP table O(n²) space leta hai, isliye expand-around-centre usse better hai.`,`Count all palindromic substrings (LC 647) mein bas har valid expand step pe ans++ karo.`]},

{id:'atoi',title:'String to Integer (atoi)',lc:8,pat:'Strings & stack',lvl:'Medium',star:0,
statement:`<p>String ko 32-bit signed integer mein convert karo: leading spaces skip karo, optional +/- sign padho, digits padho jab tak non-digit na aaye, aur [−2³¹, 2³¹−1] mein clamp karo.</p>`,
ex:`"42" -> 42   "   -42" -> -42   "4193 with words" -> 4193   "-91283472332" -> -2147483648`,
think:[`Yeh question algorithm nahi, <b>edge-case discipline</b> test karta hai.`,
`4 simple phases mein index chalao: 1) spaces skip, 2) optional sign, 3) digits padho, 4) overflow clamp.`,
`<code>long long</code> mein accumulate karo aur har digit ke baad check karo ki <code>INT_MAX</code> / <code>INT_MIN</code> cross hua kya — turant clamp karke return.`],
code:`#include <bits/stdc++.h>
using namespace std;

int myAtoi(const string& s) {
    int i = 0, n = s.size();
    while (i < n && s[i] == ' ') i++;
    int sign = 1;
    if (i < n && (s[i] == '+' || s[i] == '-')) {
        sign = (s[i] == '-') ? -1 : 1;
        i++;
    }
    long long res = 0;
    while (i < n && isdigit((unsigned char)s[i])) {
        res = res * 10 + (s[i] - '0');
        if (sign * res > INT_MAX) return INT_MAX;
        if (sign * res < INT_MIN) return INT_MIN;
        i++;
    }
    return (int)(sign * res);
}

int main() {
    for (auto& x : {"42", "   -42", "4193 with words", "words 987", "-91283472332", "+-12", ""})
        cout << myAtoi(x) << " ";
    cout << endl;
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`Empty ya sirf spaces`,`"+-12" -> 0 (sirf ek sign allowed hai)`,`INT_MAX aur INT_MIN overflow`,`Leading zeros "0032" -> 32`],
follow:[`Bina long long ke kaise karoge? Multiply se pehle check karo: if (res > INT_MAX/10 || (res == INT_MAX/10 && digit > 7)).`]},

{id:'decode',title:'Decode String',lc:394,pat:'Strings & stack',lvl:'Medium',star:0,
statement:`<p><code>k[encoded]</code> format ki string decode karo, jahan nested brackets ho sakte hain.</p>`,
ex:`"3[a]2[bc]" -> "aaabcbc"   "3[a2[c]]" -> "accaccacc"`,
think:[`Nesting ka matlab: andar wala bracket solve karne ke liye bahar wali string ko <b>pause</b> karna padega -> <b>Stack</b>.`,
`<code>cur</code> (current string) aur <code>num</code> (current number) rakho. Jab <code>'['</code> aaye, <code>{cur, num}</code> stack pe push karke dono reset karo.`,
`Jab <code>']'</code> aaye, stack se <code>{prev, k}</code> pop karo aur <code>cur = prev + (cur repeated k times)</code> bana lo.`],
dry:`"3[a2[c]]"
'3' num=3 -> '[' push("",3) -> 'a' cur="a" -> '2' num=2 -> '[' push("a",2)
'c' cur="c" -> ']' cur="a"+"cc"="acc" -> ']' cur=""+"acc"*3="accaccacc"`,
code:`#include <bits/stdc++.h>
using namespace std;

string decodeString(const string& s) {
    stack<pair<string,int>> st;
    string cur;
    int num = 0;
    for (char c : s) {
        if (isdigit((unsigned char)c)) {
            num = num * 10 + (c - '0');
        } else if (c == '[') {
            st.push({cur, num});
            cur = ""; num = 0;
        } else if (c == ']') {
            auto [prev, k] = st.top(); st.pop();
            string rep;
            for (int i = 0; i < k; i++) rep += cur;
            cur = prev + rep;
        } else {
            cur += c;
        }
    }
    return cur;
}

int main() {
    cout << decodeString("3[a]2[bc]") << endl;
    cout << decodeString("3[a2[c]]") << endl;
    cout << decodeString("10[x]") << endl;
    return 0;
}`,
cx:`O(output length) time, O(depth + output) space.`,
edge:[`Multi-digit number "10[x]"`,`Brackets ke bahar normal letters "2[abc]ef"`,`Deep nesting`],
follow:[`Recursive parser se bhi kar sakte hain jahan index reference se aage badhta hai aur ']' pe return hota hai.`]},

{id:'minstack',title:'Min Stack',lc:155,pat:'Strings & stack',lvl:'Medium',star:1,
statement:`<p>Ek stack design karo jo <code>push</code>, <code>pop</code>, <code>top</code> aur <code>getMin</code> sab <b>O(1)</b> mein kare.</p>`,
ex:`push(-2), push(0), push(-3) -> getMin()=-3 -> pop() -> top()=0 -> getMin()=-2`,
think:[`Problem yeh hai ki pop karne ke baad pichhla minimum wapas chahiye. Isliye har stack level pe us level tak ka minimum yaad rakho.`,
`Stack mein <code>pair&lt;int,int&gt;</code> store karo: <code>{value, minSoFar}</code>. Push karte waqt <code>m = min(val, st.top().second)</code>.`,
`Space optimisation: ek second <code>minSt</code> rakho jisme sirf tab push karo jab <code>val <= minSt.top()</code> (<= zaroori hai duplicates ke liye!).`],
code:`#include <bits/stdc++.h>
using namespace std;

class MinStack {
    stack<pair<int,int>> st; // {value, minSoFar}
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
    cout << ms.getMin() << " "; ms.pop();
    cout << ms.top() << " " << ms.getMin() << endl; // -3 0 -2
    return 0;
}`,
cx:`Har operation O(1) time, O(n) space.`,
edge:[`Duplicate minimum push karna (second-stack version mein <= check hona chahiye, sirf < nahi)`],
follow:[`O(1) extra space trick: 2·val − min formula encode karke stack mein daalte hain (par long long chahiye warna int overflow hota hai).`,`Max Stack mein popMax bhi chahiye ho toh DLL + ordered map / heap with lazy delete lagta hai.`]},

{id:'dailytemp',title:'Daily Temperatures (Monotonic Stack)',lc:739,pat:'Strings & stack',lvl:'Medium',star:0,
statement:`<p>Har din ke liye batao ki agla warmer temperature kitne din baad aayega (agar nahi aaye toh 0).</p>`,
ex:`[73,74,75,71,69,72,76,73] -> [1,1,4,2,1,1,0,0]`,
think:[`Brute force O(n²) hai. Notice karo: jo din abhi apne se warmer din ka wait kar rahe hain, unhe ek stack mein rakho.`,
`Stack mein indices honge aur unke temperatures <b>decreasing order</b> mein honge. Jab aaj ka temperature top se bada ho, toh aaj ka din us purane din ka answer hai! Pop karo aur distance <code>i - st.top()</code> likh do.`,
`Har index max 1 baar push aur 1 baar pop hota hai -> <b>O(n)</b>. Yeh saare "Next Greater Element" questions ka master template hai.`],
dry:`[73,74,75,71,69,72,76]
i=0(73) push0 | i=1(74)>73 -> ans[0]=1, push1 | i=2(75)>74 -> ans[1]=1, push2
i=3(71) push3 | i=4(69) push4 | i=5(72) pops 4(ans=1),3(ans=2), push5 | i=6(76) pops 5(1),2(4)`,
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> dailyTemperatures(const vector<int>& t) {
    int n = t.size();
    vector<int> ans(n, 0);
    stack<int> st; // indices with decreasing temps
    for (int i = 0; i < n; i++) {
        while (!st.empty() && t[st.top()] < t[i]) {
            ans[st.top()] = i - st.top();
            st.pop();
        }
        st.push(i);
    }
    return ans;
}

int main() {
    for (int x : dailyTemperatures({73,74,75,71,69,72,76,73})) cout << x << " ";
    cout << endl;
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
follow:[`Circular array mein Next Greater Element (LC 503): loop 0 se 2n-1 chalao aur i % n use karo.`]},

{id:'histogram',title:'Largest Rectangle in Histogram',lc:84,pat:'Strings & stack',lvl:'Hard',star:0,
statement:`<p>Bar heights array diya hai (har bar ki width 1). Histogram ke andar sabse bade rectangle ka area return karo.</p>`,
ex:`[2,1,5,6,2,3] -> 10 (heights 5 & 6, width 2)`,
think:[`Har bar <code>h[idx]</code> ko height maan ke maximum kitni width mil sakti hai? Left mein <b>previous smaller</b> se right mein <b>next smaller</b> ke beech tak!`,
`Increasing monotonic stack rakho. Jaise hi chhota bar aaye (ya end pe height 0 maan ke flush karo), top bar pop karo — ab <code>i</code> uska right boundary hai aur pop ke baad naya <code>st.top()</code> uska left boundary hai!`,
`Width = <code>st.empty() ? i : i - st.top() - 1</code>. Area = <code>height * width</code>.`],
dry:`[2,1,5,6,2,3] (+ sentinel 0 at i=6)
i=0 push 0(2) | i=1(1)<2: pop 0(h=2,w=1->2), push 1(1)
i=2(5) push 2 | i=3(6) push 3
i=4(2)<6: pop 3(h=6,w=4-2-1=1 -> 6); pop 2(h=5,w=4-1-1=2 -> 10!)`,
code:`#include <bits/stdc++.h>
using namespace std;

int largestRectangleArea(const vector<int>& h) {
    int n = h.size(), best = 0;
    stack<int> st; // increasing heights ke indices
    for (int i = 0; i <= n; i++) {
        int curH = (i == n) ? 0 : h[i]; // sentinel 0 sabko flush karega
        while (!st.empty() && h[st.top()] >= curH) {
            int height = h[st.top()]; st.pop();
            int width = st.empty() ? i : i - st.top() - 1;
            best = max(best, height * width);
        }
        st.push(i);
    }
    return best;
}

int main() {
    cout << largestRectangleArea({2,1,5,6,2,3}) << " "
         << largestRectangleArea({2,4}) << endl; // 10 4
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
edge:[`Increasing array [1,2,3,4] -> sentinel i==n wala step bhoolna mat!`,`Single bar`],
follow:[`Maximal Rectangle in a 2D binary matrix (LC 85): har row ko histogram ki heights mein convert karke yahi function call karo.`]}
);
