window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'movezeroes',title:'Move Zeroes (Single Pass, O(1) Space)',lc:283,pat:'Arrays',lvl:'Easy',star:1,pdf:1,
statement:`<p>Array ke saare <code>0</code>s ko end mein move karo, bina kisi extra array ke aur <b>single pass</b> mein, jabki non-zero elements ka relative order same rehna chahiye.</p>`,
ex:`[0,1,0,3,12] -> [1,3,12,0,0]
[0]          -> [0]`,
think:[`<b>PDF Round 3 exact question!</b> Interviewer ne specifically poocha: O(n) time, single pass, O(1) memory.`,
`<b>Two pointers (slow &amp; fast):</b> <code>slow</code> batata hai ki agla non-zero element kahan rakha jayega. <code>fast</code> poora array scan karta hai.`,
`Jab bhi <code>a[fast] != 0</code> mile, usse <code>a[slow]</code> se swap karo aur <code>slow++</code> kar do. Isse ek hi pass mein non-zero elements order maintain karte hue aage aa jaate hain aur saare zeros peeche shift ho jaate hain!`,
`<b>Pro tip jo impress karegi:</b> agar array mein bahut saare non-zeros hain aur zeros kam hain, toh <code>if (slow != fast) swap(a[slow], a[fast]);</code> lagao taaki element khud se swap na ho (writes kam honge). Aur agar relative order preserve karne ki zaroorat na ho, toh left/right 2 pointers use karke aur bhi kam swaps kar sakte ho.`],
dry:`a = [0, 1, 0, 3, 12], slow = 0
fast=0: a[0]=0 -> skip
fast=1: a[1]=1 -> swap(a[0],a[1]) -> [1,0,0,3,12], slow=1
fast=2: a[2]=0 -> skip
fast=3: a[3]=3 -> swap(a[1],a[3]) -> [1,3,0,0,12], slow=2
fast=4: a[4]=12 -> swap(a[2],a[4]) -> [1,3,12,0,0], slow=3`,
code:`#include <bits/stdc++.h>
using namespace std;

void moveZeroes(vector<int>& a) {
    int slow = 0; // agle non-zero element ki position
    for (int fast = 0; fast < (int)a.size(); fast++) {
        if (a[fast] != 0) {
            if (slow != fast) swap(a[slow], a[fast]);
            slow++;
        }
    }
}

int main() {
    vector<int> a = {0, 1, 0, 3, 12};
    moveZeroes(a);
    for (int x : a) cout << x << " ";
    cout << endl; // 1 3 12 0 0
    return 0;
}`,
cx:`O(n) time (single pass), O(1) extra space.`,
edge:[`Empty array ya single element [0]`,`Koi zero na ho [1,2,3] -> slow!=fast guard ki wajah se ek bhi unnecessary write nahi hota`,`Saare zeros [0,0,0]`],
follow:[`2-pass version (pehle non-zeros aage copy karo, phir baaki 0 bharo): agar interviewer specifically 1-pass maange toh swap wala hi dikhana.`,`Remove Element / Partition around pivot / Sort Colors isi pattern ka extension hai.`]},

{id:'sortcolors',title:'Sort Colors (Dutch National Flag)',lc:75,pat:'Arrays',lvl:'Medium',star:1,
statement:`<p>Array mein sirf <code>0</code>, <code>1</code> aur <code>2</code> hain. Inhe in-place sort karo (0 pehle, phir 1, phir 2) — ek single pass mein aur O(1) space mein.</p>`,
ex:`[2,0,2,1,1,0] -> [0,0,1,1,2,2]`,
think:[`3 pointers rakho: <code>lo</code> (0s ke baad), <code>mid</code> (current element), <code>hi</code> (2s se pehle).`,
`Invariant: <code>[0..lo-1]</code> sab 0, <code>[lo..mid-1]</code> sab 1, <code>[hi+1..n-1]</code> sab 2.`,
`Agar <code>a[mid] == 0</code>: swap(a[lo], a[mid]), <code>lo++</code>, <code>mid++</code>. Agar <code>1</code>: <code>mid++</code>. Agar <code>2</code>: swap(a[mid], a[hi]), <code>hi--</code> — <b>dhyan rahe yahan mid++ NAHI karna</b> kyunki hi se aane wala element check nahi hua hai!`],
dry:`[2,0,2,1,1,0] lo=0 mid=0 hi=5
a[0]=2 -> swap(0,5) -> [0,0,2,1,1,2] hi=4 (mid still 0!)
a[0]=0 -> swap(0,0) -> lo=1,mid=1 | a[1]=0 -> lo=2,mid=2
a[2]=2 -> swap(2,4) -> [0,0,1,1,2,2] hi=3 ...`,
code:`#include <bits/stdc++.h>
using namespace std;

void sortColors(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0)      swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else                  swap(a[mid], a[hi--]); // mid++ mat karo!
    }
}

int main() {
    vector<int> a = {2,0,2,1,1,0};
    sortColors(a);
    for (int x : a) cout << x << " ";
    cout << endl; // 0 0 1 1 2 2
    return 0;
}`,
cx:`O(n) time (single pass), O(1) space.`,
edge:[`a[mid] == 2 swap ke baad mid++ mat karna warna 0 beech mein chhoot jayega`,`Condition while (mid <= hi) honi chahiye, mid < hi nahi`]},

{id:'threesum',title:'3Sum & Container With Most Water',lc:15,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>(1) <b>3Sum:</b> Sabhi unique triplets [a,b,c] nikalo jinka sum = 0 ho. (2) <b>Container With Most Water (LC 11):</b> Do lines chuno jo sabse zyada paani hold karein.</p>`,
ex:`3Sum [-1,0,1,2,-1,-4] -> [[-1,-1,2],[-1,0,1]]
Container [1,8,6,2,5,4,8,3,7] -> 49`,
think:[`<b>3Sum:</b> Pehle sort karo. Ek element <code>a[i]</code> fix karo, aur baaki <code>[i+1..n-1]</code> pe classic Two Pointers chalao target = <code>-a[i]</code> ke liye.`,
`<b>Duplicates skip karna main catch hai:</b> <code>i > 0 && a[i] == a[i-1]</code> skip karo, aur match milne ke baad <code>l</code> aur <code>r</code> dono ke duplicates skip karo.`,
`<b>Container With Most Water:</b> <code>l=0, r=n-1</code> se start karo. Area = <code>min(h[l], h[r]) * (r - l)</code>. Hamesha <b>chhoti wall</b> ko andar badhao kyunki badi wall hilaane se min(h) badh nahi sakta aur width aur kam hogi!`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> threeSum(vector<int> a) {
    sort(a.begin(), a.end());
    vector<vector<int>> res;
    int n = a.size();
    for (int i = 0; i < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        if (a[i] > 0) break; // sorted hai, aage sab positive honge
        int l = i + 1, r = n - 1;
        while (l < r) {
            long long s = 1LL * a[i] + a[l] + a[r];
            if (s < 0) l++;
            else if (s > 0) r--;
            else {
                res.push_back({a[i], a[l], a[r]});
                l++; r--;
                while (l < r && a[l] == a[l - 1]) l++;
                while (l < r && a[r] == a[r + 1]) r--;
            }
        }
    }
    return res;
}

int maxArea(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++; else r--;
    }
    return best;
}

int main() {
    for (auto& t : threeSum({-1,0,1,2,-1,-4}))
        cout << "[" << t[0] << "," << t[1] << "," << t[2] << "] ";
    cout << "| maxArea=" << maxArea({1,8,6,2,5,4,8,3,7}) << endl;
    return 0;
}`,
cx:`3Sum: O(n²) time, O(1) extra space. Container: O(n) time, O(1) space.`},

{id:'trap',title:'Trapping Rain Water',lc:42,pat:'Arrays',lvl:'Hard',star:1,
statement:`<p>Bars ki heights di hain (har bar width 1). Baarish ke baad total kitna paani trap hoga?</p>`,
ex:`[0,1,0,2,1,0,1,3,2,1,2,1] -> 6    [4,2,0,3,2,5] -> 9`,
think:[`Ek single column pe kitna paani rukega? <code>min(leftMax, rightMax) - height[i]</code> (agar positive ho).`,
`Prefix/suffix max arrays bana ke O(n) time / O(n) space ho jata hai. Par interview mein <b>O(1) space two-pointer</b> puchte hain.`,
`<code>l=0, r=n-1, leftMax=0, rightMax=0</code>. Agar <code>leftMax < rightMax</code>, toh left wale column <code>l</code> ke right side mein kam se kam <code>rightMax</code> (> leftMax) wall pakka hai! Isliye column <code>l</code> ka paani sirf <code>leftMax</code> se decide ho jata hai -> <code>water += leftMax - h[l]; l++;</code>. Warna right side handle karo.`],
dry:`[4,2,0,3,2,5]: lmax=4 < rmax=5 -> l=1:+2, l=2:+4, l=3:+1, l=4:+2 -> total 9`,
code:`#include <bits/stdc++.h>
using namespace std;

int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        leftMax = max(leftMax, h[l]);
        rightMax = max(rightMax, h[r]);
        if (leftMax < rightMax) {
            water += leftMax - h[l];
            l++;
        } else {
            water += rightMax - h[r];
            r--;
        }
    }
    return water;
}

int main() {
    cout << trap({0,1,0,2,1,0,1,3,2,1,2,1}) << " " << trap({4,2,0,3,2,5}) << endl; // 6 9
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`2 se kam bars -> 0`,`Strictly increasing/decreasing -> 0`,`Empty array`],
follow:[`2D Trapping Rain Water (LC 407): boundary se min-heap (Dijkstra style) chalate hain.`]},

{id:'prodexcept',title:'Product of Array Except Self',lc:238,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>Har index <code>i</code> pe baaki sab elements ka product return karo. Division allowed nahi hai aur O(n) time chahiye.</p>`,
ex:`[1,2,3,4] -> [24,12,8,6]   [-1,1,0,-3,3] -> [0,0,9,0,0]`,
think:[`<code>ans[i] = (left ke sab ka product) × (right ke sab ka product)</code>.`,
`Pass 1 (left→right): <code>ans[i]</code> mein <code>a[0..i-1]</code> ka product store karo.`,
`Pass 2 (right→left): ek running variable <code>right = 1</code> rakho aur <code>ans[i] *= right; right *= a[i];</code>. Output array extra space mein count nahi hota, toh O(1) extra space.`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> productExceptSelf(const vector<int>& a) {
    int n = a.size();
    vector<int> ans(n, 1);
    for (int i = 1; i < n; i++) ans[i] = ans[i - 1] * a[i - 1];
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        ans[i] *= right;
        right *= a[i];
    }
    return ans;
}

int main() {
    for (int x : productExceptSelf({1,2,3,4})) cout << x << " ";
    cout << endl; // 24 12 8 6
    return 0;
}`,
cx:`O(n) time, O(1) extra space.`,
edge:[`Ek 0 ho toh sirf wahi index non-zero aayega`,`Do ya zyada 0s pe poora array 0`]},

{id:'nextperm',title:'Next Permutation',lc:31,pat:'Arrays',lvl:'Medium',star:1,
statement:`<p>Array ko in-place next lexicographically greater permutation mein badlo. Agar already sabse bada ho toh ascending sort kar do.</p>`,
ex:`[1,3,5,4,2] -> [1,4,2,3,5]   [3,2,1] -> [1,2,3]`,
think:[`Counting jaisa socho: agla number banane ke liye sabse <b>rightmost</b> jagah badalni hai jahan badh sake, aur uske baad ka hissa sabse chhota rakhna hai.`,
`1) Right se pehla index <code>i</code> dhundho jahan <code>a[i] < a[i+1]</code> (pivot). Iske baad wala suffix descending hota hai.`,
`2) Agar koi pivot nahi mila, toh poora array descending hai -> bas reverse kar do.`,
`3) Suffix mein right se pehla element dhundho jo <code>a[i]</code> se bada hai, swap karo, aur suffix ko reverse kar do (kyunki woh descending tha, reverse hoke smallest/ascending ban jayega!).`],
dry:`[1,3,5,4,2] -> pivot i=1 (val 3) -> suffix mein 3 se bada rightmost=4 -> swap -> [1,4,5,3,2] -> reverse suffix -> [1,4,2,3,5]`,
code:`#include <bits/stdc++.h>
using namespace std;

void nextPermutation(vector<int>& a) {
    int n = a.size(), i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) j--;
        swap(a[i], a[j]);
    }
    reverse(a.begin() + i + 1, a.end());
}

int main() {
    vector<int> a = {1,3,5,4,2};
    nextPermutation(a);
    for (int x : a) cout << x << " ";
    cout << endl; // 1 4 2 3 5
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`Duplicates handle karne ke liye >= aur <= zaroori hai`,`Single element array`]},

{id:'spiral',title:'Spiral Matrix',lc:54,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>m × n matrix ke elements ko spiral order (right, down, left, up) mein return karo.</p>`,
ex:`[[1,2,3],[4,5,6],[7,8,9]] -> [1,2,3,6,9,8,7,4,5]`,
think:[`4 walls rakho: <code>top, bottom, left, right</code>.`,
`<b>Classic bug:</b> bottom row aur left column chalane se pehle phir se <code>if (top <= bottom)</code> aur <code>if (left <= right)</code> check karo, warna 1xN ya Mx1 matrix mein elements double print ho jaate hain!`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> spiralOrder(const vector<vector<int>>& m) {
    vector<int> res;
    if (m.empty() || m[0].empty()) return res;
    int top = 0, bottom = m.size() - 1, left = 0, right = m[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) res.push_back(m[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) res.push_back(m[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) res.push_back(m[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) res.push_back(m[r][left]);
            left++;
        }
    }
    return res;
}

int main() {
    for (int x : spiralOrder({{1,2,3},{4,5,6},{7,8,9}})) cout << x << " ";
    cout << endl;
    return 0;
}`,
cx:`O(m·n) time, O(1) extra space.`,
edge:[`1 row ya 1 column matrix (double-print bug!)`,`Empty matrix`]},

{id:'rotateimg',title:'Rotate Image (90° Clockwise In-Place)',lc:48,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>Ek n × n 2D matrix ko 90° clockwise rotate karo, <b>in-place</b> (bina extra matrix ke).</p>`,
ex:`[[1,2,3],[4,5,6],[7,8,9]] -> [[7,4,1],[8,5,2],[9,6,3]]`,
think:[`2 simple steps jo kabhi galat nahi hote: 1) Matrix ka <b>Transpose</b> lo (<code>swap(m[i][j], m[j][i])</code> sirf <code>j > i</code> ke liye). 2) Har row ko <b>reverse</b> kar do!`,
`Anti-clockwise 90° chahiye toh pehle har row reverse karo, phir transpose lo (ya transpose karke columns reverse karo).`],
code:`#include <bits/stdc++.h>
using namespace std;

void rotate90(vector<vector<int>>& m) {
    int n = m.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            swap(m[i][j], m[j][i]);       // transpose
    for (auto& row : m)
        reverse(row.begin(), row.end());  // reverse each row
}

int main() {
    vector<vector<int>> m = {{1,2,3},{4,5,6},{7,8,9}};
    rotate90(m);
    for (auto& r : m) { for (int x : r) cout << x << " "; cout << "| "; }
    cout << endl; // 7 4 1 | 8 5 2 | 9 6 3 |
    return 0;
}`,
cx:`O(n²) time, O(1) space.`},

{id:'kadane',title:'Maximum Subarray (Kadane)',lc:53,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>Largest sum wala contiguous subarray dhundho aur uska sum return karo.</p>`,
ex:`[-2,1,-3,4,-1,2,1,-5,4] -> 6    [-3,-1,-2] -> -1`,
think:[`Har index pe socho: ya toh pichhla subarray extend karo (<code>cur + a[i]</code>), ya yahin se naya shuru karo (<code>a[i]</code>).`,
`<b>Trap:</b> <code>cur = best = a[0]</code> se start karo, 0 se nahi — warna all-negative array pe answer 0 aa jayega jo galat hai!`],
code:`#include <bits/stdc++.h>
using namespace std;

int maxSubArray(const vector<int>& a) {
    int cur = a[0], best = a[0];
    for (int i = 1; i < (int)a.size(); i++) {
        cur = max(a[i], cur + a[i]);
        best = max(best, cur);
    }
    return best;
}

int main() {
    cout << maxSubArray({-2,1,-3,4,-1,2,1,-5,4}) << " " << maxSubArray({-3,-1,-2}) << endl; // 6 -1
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
follow:[`Maximum Product Subarray (LC 152): curMax aur curMin dono track karo kyunki negative * negative positive ban jata hai.`]},

{id:'merge',title:'Merge Intervals',lc:56,pat:'Arrays',lvl:'Medium',star:1,
statement:`<p>Saare overlapping intervals merge karke final list return karo.</p>`,
ex:`[[1,3],[2,6],[8,10],[15,18]] -> [[1,6],[8,10],[15,18]]`,
think:[`Start time ke basis pe <b>sort</b> kar do. Ab ek interval sirf apne pichhle merged interval se overlap kar sakta hai.`,
`Agar <code>in[0] <= res.back()[1]</code> hai, toh <code>res.back()[1] = max(res.back()[1], in[1])</code> (max lena zaroori hai taaki [1,10] aur [2,3] milke [1,10] hi rahe!).`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> mergeIntervals(vector<vector<int>> v) {
    sort(v.begin(), v.end());
    vector<vector<int>> res;
    for (auto& in : v) {
        if (res.empty() || res.back()[1] < in[0]) res.push_back(in);
        else res.back()[1] = max(res.back()[1], in[1]);
    }
    return res;
}

int main() {
    for (auto& in : mergeIntervals({{1,3},{2,6},{8,10},{15,18}}))
        cout << "[" << in[0] << "," << in[1] << "] ";
    cout << endl;
    return 0;
}`,
cx:`O(n log n) time, O(n) output space.`,
follow:[`Minimum Meeting Rooms (LC 253): starts aur ends alag sort karke sweep karo ya min-heap use karo.`]},

{id:'dupnum',title:'Find the Duplicate Number',lc:287,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>n+1 integers in range [1, n] mein ek number repeat ho raha hai. Array modify kiye bina aur O(1) extra space mein usse dhundho.</p>`,
ex:`[1,3,4,2,2] -> 2   [3,1,3,4,2] -> 3`,
think:[`Sorting aur hash set mana hain. Index <code>i -> a[i]</code> ko ek linked list pointer samjho: do indices same value pe point kar rahe hain, matlab ek <b>cycle</b> hai!`,
`Floyd's Tortoise &amp; Hare: slow 1 step, fast 2 steps jab tak milein. Phir slow ko start pe bhej ke dono 1-1 step chalao — jahan milenge wahi duplicate hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

int findDuplicate(const vector<int>& a) {
    int slow = a[0], fast = a[0];
    do {
        slow = a[slow];
        fast = a[a[fast]];
    } while (slow != fast);
    slow = a[0];
    while (slow != fast) {
        slow = a[slow];
        fast = a[fast];
    }
    return slow;
}

int main() {
    cout << findDuplicate({1,3,4,2,2}) << " " << findDuplicate({3,1,3,4,2}) << endl; // 2 3
    return 0;
}`,
cx:`O(n) time, O(1) space.`},

{id:'twosum',title:'Two Sum',lc:1,pat:'Hashing & window',lvl:'Easy',star:0,
statement:`<p>Do indices return karo jinka sum <code>target</code> ke barabar ho.</p>`,
ex:`[2,7,11,15], target=9 -> [0,1]`,
think:[`Har element <code>x</code> ke liye check karo: kya <code>target - x</code> pehle aa chuka hai? HashMap <code>val -> index</code> O(1) mein batata hai. Check pehle karo, insert baad mein, warna khud se pair ho jayega.`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> twoSum(const vector<int>& a, int target) {
    unordered_map<int,int> seen;
    for (int i = 0; i < (int)a.size(); i++) {
        auto it = seen.find(target - a[i]);
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {};
}

int main() {
    auto r = twoSum({2,7,11,15}, 9);
    cout << r[0] << " " << r[1] << endl; // 0 1
    return 0;
}`,
cx:`O(n) time, O(n) space.`},

{id:'subk',title:'Subarray Sum Equals K',lc:560,pat:'Hashing & window',lvl:'Medium',star:1,
statement:`<p>Kitne contiguous subarrays ka sum <code>k</code> hai? Negatives allowed hain.</p>`,
ex:`[1,1,1], k=2 -> 2   [1,-1,0], k=0 -> 3`,
think:[`Negatives ki wajah se sliding window fail hota hai (window monotonic nahi rehti).`,
`Prefix sum use karo: agar abhi tak ka sum <code>S</code> hai aur pehle kabhi prefix sum <code>S - k</code> aaya tha, toh beech ka subarray sum exact <code>k</code> hai!`,
`Map mein <code>cnt[0] = 1</code> seed karna mat bhoolna (index 0 se shuru hone wale subarrays ke liye).`],
code:`#include <bits/stdc++.h>
using namespace std;

int subarraySum(const vector<int>& a, int k) {
    unordered_map<long long,int> cnt;
    cnt[0] = 1;
    long long sum = 0; int ans = 0;
    for (int x : a) {
        sum += x;
        auto it = cnt.find(sum - k);
        if (it != cnt.end()) ans += it->second;
        cnt[sum]++;
    }
    return ans;
}

int main() {
    cout << subarraySum({1,1,1}, 2) << " " << subarraySum({1,-1,0}, 0) << endl; // 2 3
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
follow:[`Longest subarray with sum K: count ki jagah prefix sum ka FIRST index store karo.`]},

{id:'lswr',title:'Longest Substring Without Repeating Characters',lc:3,pat:'Hashing & window',lvl:'Medium',star:1,
statement:`<p>Bina kisi repeating character wali sabse lambi substring ki length return karo.</p>`,
ex:`"abcabcbb" -> 3 ("abc")   "abba" -> 2`,
think:[`Sliding window <code>[l, r]</code> rakho. Har char ka <code>last</code> index 256-size array mein store karo.`,
`<b>Trap:</b> <code>"abba"</code> mein jab second 'a' aayega toh <code>last['a'] = 0</code> window ke bahar left mein pada hai! Isliye <code>l</code> ko peeche nahi jaane dena: <code>if (last[c] >= l) l = last[c] + 1;</code>.`],
code:`#include <bits/stdc++.h>
using namespace std;

int lengthOfLongestSubstring(const string& s) {
    vector<int> last(256, -1);
    int best = 0, l = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        unsigned char c = s[r];
        if (last[c] >= l) l = last[c] + 1;
        last[c] = r;
        best = max(best, r - l + 1);
    }
    return best;
}

int main() {
    cout << lengthOfLongestSubstring("abcabcbb") << " "
         << lengthOfLongestSubstring("abba") << endl; // 3 2
    return 0;
}`,
cx:`O(n) time, O(1) space.`},

{id:'minwin',title:'Minimum Window Substring',lc:76,pat:'Hashing & window',lvl:'Hard',star:0,
statement:`<p><code>s</code> ki sabse chhoti substring return karo jisme <code>t</code> ke saare characters (duplicates samet) maujood hon.</p>`,
ex:`s="ADOBECODEBANC", t="ABC" -> "BANC"`,
think:[`Expand <code>r</code> jab tak window valid na ho (<code>missing == 0</code>). Phir shrink <code>l</code> jab tak valid rahe, best length record karte hue.`],
code:`#include <bits/stdc++.h>
using namespace std;

string minWindow(const string& s, const string& t) {
    vector<int> need(128, 0);
    for (unsigned char c : t) need[c]++;
    int missing = t.size(), l = 0, bestL = 0, bestLen = INT_MAX;
    for (int r = 0; r < (int)s.size(); r++) {
        unsigned char rc = s[r];
        if (need[rc] > 0) missing--;
        need[rc]--;
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            unsigned char lc = s[l];
            need[lc]++;
            if (need[lc] > 0) missing++;
            l++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}

int main() {
    cout << minWindow("ADOBECODEBANC", "ABC") << endl; // BANC
    return 0;
}`,
cx:`O(|s| + |t|) time, O(1) space.`},

{id:'longcons',title:'Longest Consecutive Sequence',lc:128,pat:'Hashing & window',lvl:'Medium',star:0,
statement:`<p>Unsorted array mein sabse lambi consecutive integers ki sequence ki length O(n) mein batao.</p>`,
ex:`[100,4,200,1,3,2] -> 4 (1,2,3,4)`,
think:[`Sabko <code>unordered_set</code> mein daalo. Counting sirf tab shuru karo jab <code>x - 1</code> set mein NA ho (matlab <code>x</code> sequence ki shuruat hai). Isse har number max 2 baar visit hota hai -> O(n).`],
code:`#include <bits/stdc++.h>
using namespace std;

int longestConsecutive(const vector<int>& a) {
    unordered_set<int> st(a.begin(), a.end());
    int best = 0;
    for (int x : st) {
        if (st.count(x - 1)) continue;
        int len = 1;
        while (st.count(x + len)) len++;
        best = max(best, len);
    }
    return best;
}

int main() {
    cout << longestConsecutive({100,4,200,1,3,2}) << endl; // 4
    return 0;
}`,
cx:`O(n) average time, O(n) space.`},

{id:'rotsearch',title:'Search in Rotated Sorted Array',lc:33,pat:'Binary search',lvl:'Medium',star:1,
statement:`<p>Ek rotated sorted array (distinct values) mein <code>target</code> ka index O(log n) mein return karo, warna -1.</p>`,
ex:`[4,5,6,7,0,1,2], target=0 -> 4`,
think:[`Har <code>mid</code> pe kam se kam <b>ek half pakka sorted</b> hota hai! Check <code>a[lo] <= a[mid]</code>: agar true hai toh left half sorted hai; dekho target usme lie karta hai ya nahi. Warna right half sorted hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

int search(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) {
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

int main() {
    cout << search({4,5,6,7,0,1,2}, 0) << " " << search({4,5,6,7,0,1,2}, 3) << endl; // 4 -1
    return 0;
}`,
cx:`O(log n) time, O(1) space.`,
follow:[`Duplicates (LC 81) mein jab a[lo]==a[mid]==a[hi] ho toh lo++, hi-- kar do (worst case O(n)).`]},

{id:'firstlast',title:'First and Last Position of Element',lc:34,pat:'Binary search',lvl:'Medium',star:0,
statement:`<p>Sorted array mein <code>target</code> ki pehli aur aakhri position O(log n) mein nikalo.</p>`,
ex:`[5,7,7,8,8,10], target=8 -> [3,4]`,
think:[`Do binary searches: <code>lowerBound</code> (pehla index ≥ target) aur <code>upperBound</code> (pehla index > target). Last position = <code>upperBound - 1</code>.`,
`<b>Bug fix:</b> <code>lowerBound(a, target + 1)</code> likhne pe <code>target == INT_MAX</code> mein integer overflow hota hai! Alag <code>upperBound</code> likhna zyada safe hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

int lowerBound(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int upperBound(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

vector<int> searchRange(const vector<int>& a, int t) {
    int first = lowerBound(a, t);
    if (first == (int)a.size() || a[first] != t) return {-1, -1};
    return {first, upperBound(a, t) - 1};
}

int main() {
    auto r = searchRange({5,7,7,8,8,10}, 8);
    cout << r[0] << " " << r[1] << endl; // 3 4
    return 0;
}`,
cx:`O(log n) time, O(1) space.`},

{id:'koko',title:'Koko Eating Bananas (Binary Search on Answer)',lc:875,pat:'Binary search',lvl:'Medium',star:0,
statement:`<p>Piles aur <code>h</code> hours diye hain. Minimum integer speed <code>k</code> nikalo jisse Koko saare bananas time pe kha le.</p>`,
ex:`piles=[3,6,7,11], h=8 -> 4`,
think:[`Answer monotonic hai (FFFTTT): agar speed <code>k</code> pe ho jata hai toh har badi speed pe bhi ho jayega. <code>[1, maxPile]</code> pe binary search karo. Integer ceiling = <code>(p + k - 1) / k</code>.`],
code:`#include <bits/stdc++.h>
using namespace std;

bool canFinish(const vector<int>& piles, int h, long long k) {
    long long hrs = 0;
    for (int p : piles) hrs += (p + k - 1) / k;
    return hrs <= h;
}

int minEatingSpeed(const vector<int>& piles, int h) {
    long long lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (canFinish(piles, h, mid)) hi = mid;
        else lo = mid + 1;
    }
    return (int)lo;
}

int main() {
    cout << minEatingSpeed({3,6,7,11}, 8) << " " << minEatingSpeed({30,11,23,4,20}, 5) << endl; // 4 30
    return 0;
}`,
cx:`O(n · log(maxPile)) time, O(1) space.`}
);
