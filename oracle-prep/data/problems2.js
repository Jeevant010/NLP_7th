window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'trap',title:'Trapping Rain Water',lc:42,pat:'Arrays',lvl:'Hard',star:1,
statement:`<p>Given bar heights (each bar has width 1), compute how much water is trapped after it rains.</p>`,
ex:`[0,1,0,2,1,0,1,3,2,1,2,1] -> 6
[4,2,0,3,2,5]             -> 9`,
think:[`Look at <b>one column</b>. The water above it is min(tallest bar to its left, tallest bar to its right) − its own height, or 0 if that's negative.`,`Brute force: for each column, scan left and right for the maxima, O(n²).`,`Better: precompute leftMax[] and rightMax[] arrays. That's O(n) time and O(n) space.`,`Best: two pointers. If leftMax &lt; rightMax, the left column's water is decided by leftMax alone, because something at least as tall exists on the right. So handle the left side and move l. Otherwise handle the right side. O(1) space.`],
dry:`h = [4,2,0,3,2,5]
l=0 r=5 lmax=4 rmax=5 : lmax<rmax -> move l
l=1 h=2 water += 4-2 = 2
l=2 h=0 water += 4-0 = 4  (total 6)
l=3 h=3 water += 4-3 = 1  (total 7)
l=4 h=2 water += 4-2 = 2  (total 9)
l=5 == r stop -> 9`,
code:`#include <bits/stdc++.h>
using namespace std;

int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        leftMax  = max(leftMax, h[l]);
        rightMax = max(rightMax, h[r]);
        if (leftMax < rightMax) {
            // right side has a wall >= leftMax, so leftMax decides column l
            water += leftMax - h[l];
            l++;
        } else {
            // symmetric: rightMax decides column r
            water += rightMax - h[r];
            r--;
        }
    }
    return water;
}

int main() {
    cout << trap({0,1,0,2,1,0,1,3,2,1,2,1}) << endl;  // 6
    cout << trap({4,2,0,3,2,5}) << endl;              // 9
    cout << trap({}) << endl;                         // 0
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`Fewer than 3 bars: no water can be trapped`,`Strictly increasing or decreasing heights: 0`,`An empty array, which the l &lt; r loop handles`],
follow:[`Explain the prefix-max version first if the two-pointer argument feels shaky. Interviewers accept it and then ask for O(1) space.`,`The 2D version (LeetCode 407) uses a min-heap over the boundary, Dijkstra-style.`]},

{id:'prodexcept',title:'Product of Array Except Self',lc:238,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>Return an array where ans[i] is the product of every element except nums[i]. You can't use division, and it must be O(n).</p>`,
ex:`[1,2,3,4] -> [24,12,8,6]
[-1,1,0,-3,3] -> [0,0,9,0,0]`,
think:[`ans[i] = (product of everything to the left of i) × (product of everything to the right of i).`,`Pass 1, left to right: ans[i] = running product of the left side.`,`Pass 2, right to left: keep a running product of the right side and multiply it into ans[i].`,`The output array doesn't count as extra space, so this is O(1) extra.`],
dry:`nums   1  2  3  4
left   1  1  2  6     (product before i)
right 24 12  4  1     (product after i)
ans   24 12  8  6`,
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> productExceptSelf(const vector<int>& a) {
    int n = a.size();
    vector<int> ans(n, 1);
    // pass 1: ans[i] = product of a[0..i-1]
    for (int i = 1; i < n; i++) ans[i] = ans[i - 1] * a[i - 1];
    // pass 2: multiply in the product of a[i+1..n-1]
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        ans[i] *= right;
        right *= a[i];
    }
    return ans;
}

int main() {
    for (int x : productExceptSelf({1,2,3,4})) cout << x << " ";
    cout << endl;   // 24 12 8 6
    for (int x : productExceptSelf({-1,1,0,-3,3})) cout << x << " ";
    cout << endl;   // 0 0 9 0 0
    return 0;
}`,
cx:`O(n) time, O(1) extra space.`,
edge:[`One zero: only that index gets a non-zero product`,`Two or more zeros: everything is 0`,`Negative numbers`],
follow:[`Why not use division? It breaks on zeros, and the interviewer has banned it anyway.`]},

{id:'nextperm',title:'Next Permutation',lc:31,pat:'Arrays',lvl:'Medium',star:1,
statement:`<p>Rearrange the numbers into the next lexicographically greater permutation, in place. If none exists (it's the largest), rearrange into the smallest (sorted ascending).</p>`,
ex:`[1,2,3] -> [1,3,2]
[3,2,1] -> [1,2,3]
[1,1,5] -> [1,5,1]
[1,3,5,4,2] -> [1,4,2,3,5]`,
think:[`Think of counting: to get the next number, change the <b>rightmost</b> position you can, and make the part after it as small as possible.`,`From the right, find the first i with a[i] &lt; a[i+1]. Everything after i is in descending order, which is already the largest arrangement of that suffix, so i is the pivot.`,`If there's no such i, the whole array is descending: reverse it and stop.`,`Swap a[i] with the smallest element in the suffix that's larger than a[i]. Because the suffix is descending, that's the rightmost one larger than a[i].`,`Reverse the suffix so it's ascending, which makes it the smallest arrangement.`],
dry:`[1,3,5,4,2]
pivot: from right, 4>2, 5>4, 3<5 -> i=1 (value 3)
rightmost > 3 in suffix [5,4,2] is 4 (index 3) -> swap -> [1,4,5,3,2]
reverse suffix after i -> [1,4,2,3,5]`,
code:`#include <bits/stdc++.h>
using namespace std;

void nextPermutation(vector<int>& a) {
    int n = a.size(), i = n - 2;
    // 1. find the pivot: first index from the right with a[i] < a[i+1]
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i >= 0) {
        // 2. rightmost element bigger than the pivot
        int j = n - 1;
        while (a[j] <= a[i]) j--;
        swap(a[i], a[j]);
    }
    // 3. suffix is descending -> reverse to make it the smallest
    reverse(a.begin() + i + 1, a.end());
}

int main() {
    vector<vector<int>> tests = {{1,2,3},{3,2,1},{1,1,5},{1,3,5,4,2}};
    for (auto& t : tests) {
        nextPermutation(t);
        for (int x : t) cout << x << " ";
        cout << endl;
    }
    // 1 3 2 / 1 2 3 / 1 5 1 / 1 4 2 3 5
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`Duplicates: use ≥ and ≤ in the comparisons so they're skipped correctly`,`A single element`,`An already-largest permutation wraps around to sorted`],
follow:[`What's the k-th permutation? Use the factorial number system (LeetCode 60).`,`<code>std::next_permutation</code> does exactly this. Say you know it, but write it yourself.`]},

{id:'spiral',title:'Spiral Matrix',lc:54,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>Return all elements of an m × n matrix in spiral order: right, down, left, up, then repeat inwards.</p>`,
ex:`[[1,2,3],[4,5,6],[7,8,9]] -> [1,2,3,6,9,8,7,4,5]
[[1,2,3,4],[5,6,7,8],[9,10,11,12]] -> [1,2,3,4,8,12,11,10,9,5,6,7]`,
think:[`Keep four walls: top, bottom, left, right.`,`Walk the top row (left→right), then top++. Walk the right column (top→bottom), then right−−.`,`<b>The bug interviewers look for:</b> before walking the bottom row and the left column, check top ≤ bottom and left ≤ right again. Otherwise a single remaining row or column gets printed twice.`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> spiralOrder(const vector<vector<int>>& m) {
    vector<int> res;
    if (m.empty()) return res;
    int top = 0, bottom = m.size() - 1, left = 0, right = m[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) res.push_back(m[top][c]);   // ->
        top++;
        for (int r = top; r <= bottom; r++) res.push_back(m[r][right]); // down
        right--;
        if (top <= bottom) {                    // a row is still left
            for (int c = right; c >= left; c--) res.push_back(m[bottom][c]); // <-
            bottom--;
        }
        if (left <= right) {                    // a column is still left
            for (int r = bottom; r >= top; r--) res.push_back(m[r][left]);   // up
            left++;
        }
    }
    return res;
}

int main() {
    for (int x : spiralOrder({{1,2,3},{4,5,6},{7,8,9}})) cout << x << " ";
    cout << endl;  // 1 2 3 6 9 8 7 4 5
    for (int x : spiralOrder({{1,2,3,4},{5,6,7,8},{9,10,11,12}})) cout << x << " ";
    cout << endl;  // 1 2 3 4 8 12 11 10 9 5 6 7
    for (int x : spiralOrder({{1},{2},{3}})) cout << x << " ";
    cout << endl;  // 1 2 3
    return 0;
}`,
cx:`O(m·n) time, O(1) extra space.`,
edge:[`A single row`,`A single column (the double-print bug)`,`An empty matrix`],
follow:[`Spiral Matrix II: fill 1..n² in spiral order using the same walls.`,`Rotate Image by 90° in place: transpose, then reverse each row.`]},

{id:'kadane',title:'Maximum Subarray (Kadane)',lc:53,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>Find the contiguous subarray with the largest sum and return that sum.</p>`,
ex:`[-2,1,-3,4,-1,2,1,-5,4] -> 6   ([4,-1,2,1])
[-3,-1,-2] -> -1`,
think:[`At each index, the best subarray <b>ending here</b> either extends the previous one or starts fresh: cur = max(a[i], cur + a[i]).`,`If the running sum is negative, it can only hurt whatever comes next, so drop it.`,`Initialise with a[0], not 0, or an all-negative array returns 0 by mistake.`],
dry:`a   -2  1  -3  4  -1  2  1  -5  4
cur -2  1  -2  4   3  5  6   1  5
best-2  1   1  4   4  5  6   6  6  -> 6`,
code:`#include <bits/stdc++.h>
using namespace std;

int maxSubArray(const vector<int>& a) {
    int cur = a[0], best = a[0];   // NOT 0: handles all-negative arrays
    for (int i = 1; i < (int)a.size(); i++) {
        cur = max(a[i], cur + a[i]);   // extend or restart
        best = max(best, cur);
    }
    return best;
}

int main() {
    cout << maxSubArray({-2,1,-3,4,-1,2,1,-5,4}) << endl;  // 6
    cout << maxSubArray({-3,-1,-2}) << endl;               // -1
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`All negative numbers`,`A single element`],
follow:[`Return the indices too: record start = i when you restart, and copy it when best improves.`,`Maximum product subarray: track both the max and the min, because a negative times a negative can become the max.`]},

{id:'merge',title:'Merge Intervals',lc:56,pat:'Arrays',lvl:'Medium',star:1,
statement:`<p>Merge all overlapping intervals and return the merged list.</p>`,
ex:`[[1,3],[2,6],[8,10],[15,18]] -> [[1,6],[8,10],[15,18]]
[[1,4],[4,5]] -> [[1,5]]`,
think:[`Once intervals are <b>sorted by start</b>, an interval can only overlap the one just before it in the merged list.`,`If the current start ≤ the last merged end, they overlap: extend the end to the max of the two ends. Otherwise start a new interval.`,`Taking the max matters: [1,10] followed by [2,3] must stay [1,10].`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> mergeIntervals(vector<vector<int>> v) {
    sort(v.begin(), v.end());                    // by start, then end
    vector<vector<int>> res;
    for (auto& in : v) {
        if (res.empty() || res.back()[1] < in[0]) {
            res.push_back(in);                   // no overlap: new block
        } else {
            res.back()[1] = max(res.back()[1], in[1]);  // overlap: extend
        }
    }
    return res;
}

int main() {
    for (auto& in : mergeIntervals({{1,3},{2,6},{8,10},{15,18}}))
        cout << "[" << in[0] << "," << in[1] << "] ";
    cout << endl;   // [1,6] [8,10] [15,18]
    for (auto& in : mergeIntervals({{1,10},{2,3},{4,5}}))
        cout << "[" << in[0] << "," << in[1] << "] ";
    cout << endl;   // [1,10]
    return 0;
}`,
cx:`O(n log n) for the sort, O(n) for the output.`,
edge:[`Touching intervals like [1,4] and [4,5] count as overlapping here (≤). Clarify this with the interviewer.`,`One interval containing another`],
follow:[`Insert Interval (57): no sort needed. Add the ones before, merge the overlapping ones, add the ones after.`,`Minimum meeting rooms: sort the starts and ends separately and sweep, or use a min-heap of end times.`,`Non-overlapping intervals (fewest removals): sort by end and keep greedily.`]},

{id:'dupnum',title:'Find the Duplicate Number',lc:287,pat:'Arrays',lvl:'Medium',star:0,
statement:`<p>An array of n+1 integers, each in [1, n], has exactly one repeated value (which may repeat several times). Find it without modifying the array, using O(1) extra space.</p>`,
ex:`[1,3,4,2,2] -> 2
[3,1,3,4,2] -> 3`,
think:[`The easy answers are banned: a hash set uses O(n) space, and sorting modifies the array.`,`Treat it as a linked list: from index i, follow the edge to a[i]. Two indices point to the same value, so the path contains a <b>cycle</b>, and the cycle's entry point is the duplicate.`,`Floyd's algorithm: slow moves 1 step and fast moves 2 until they meet. Then reset one pointer to the start and move both 1 step at a time. They meet at the cycle entrance.`,`Alternative: binary search on the value. For mid, count the elements ≤ mid. If the count &gt; mid, the duplicate is ≤ mid. That's O(n log n).`],
code:`#include <bits/stdc++.h>
using namespace std;

int findDuplicate(const vector<int>& a) {
    int slow = a[0], fast = a[0];
    do {                       // phase 1: find a meeting point inside the cycle
        slow = a[slow];
        fast = a[a[fast]];
    } while (slow != fast);
    slow = a[0];               // phase 2: walk from the start and from the meeting point
    while (slow != fast) {
        slow = a[slow];
        fast = a[fast];
    }
    return slow;               // the cycle entrance = duplicated value
}

int main() {
    cout << findDuplicate({1,3,4,2,2}) << endl;  // 2
    cout << findDuplicate({3,1,3,4,2}) << endl;  // 3
    cout << findDuplicate({2,2,2,2,2}) << endl;  // 2
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
follow:[`Why does phase 2 work? If the distance to the cycle entrance is F and the cycle length is C, the meeting point is F steps short of a whole number of cycles. So walking F steps from both places lands at the entrance.`]},

{id:'twosum',title:'Two Sum',lc:1,pat:'Hashing & window',lvl:'Easy',star:0,
statement:`<p>Return the indices of the two numbers that add up to <code>target</code>. There's exactly one answer, and you can't use the same element twice.</p>`,
ex:`[2,7,11,15], target 9 -> [0,1]
[3,3], target 6 -> [0,1]`,
think:[`For each x, you're asking: "have I already seen target − x?" A <b>hash map</b> from value to index answers that in O(1).`,`Check before you insert, so an element isn't paired with itself.`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> twoSum(const vector<int>& a, int target) {
    unordered_map<int,int> seen;              // value -> index
    for (int i = 0; i < (int)a.size(); i++) {
        auto it = seen.find(target - a[i]);   // partner seen earlier?
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;                       // insert after checking
    }
    return {};
}

int main() {
    auto r = twoSum({2,7,11,15}, 9);  cout << r[0] << " " << r[1] << endl;  // 0 1
    r = twoSum({3,3}, 6);             cout << r[0] << " " << r[1] << endl;  // 0 1
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
follow:[`If the array is sorted, use two pointers instead: O(1) space.`,`3Sum: sort, fix one element, then two-pointer the rest, skipping duplicates.`]},

{id:'subk',title:'Subarray Sum Equals K',lc:560,pat:'Hashing & window',lvl:'Medium',star:1,
statement:`<p>Count the contiguous subarrays whose sum equals k. The values can be negative.</p>`,
ex:`[1,1,1], k=2 -> 2
[1,2,3], k=3 -> 2   ([1,2] and [3])
[1,-1,0], k=0 -> 3`,
think:[`Sliding window fails here because negatives make the window sum non-monotonic. That's the trap.`,`Prefix sums: sum(l..r) = P[r] − P[l−1]. You want P[r] − P[l−1] = k, which means P[l−1] = P[r] − k.`,`So as you sweep, count how many earlier prefixes equal (current − k). A hash map from prefix sum to count gives that in O(1).`,`Seed the map with {0: 1}, the empty prefix, so subarrays starting at index 0 are counted.`],
dry:`a = [1,2,3], k = 3        map {0:1}
x=1 sum=1 need -2 -> 0       map {0:1,1:1}
x=2 sum=3 need 0  -> +1 (1)  map {..,3:1}
x=3 sum=6 need 3  -> +1 (2)  map {..,6:1}
answer 2`,
code:`#include <bits/stdc++.h>
using namespace std;

int subarraySum(const vector<int>& a, int k) {
    unordered_map<long long,int> cnt;  // prefix sum -> how many times seen
    cnt[0] = 1;                        // empty prefix
    long long sum = 0;
    int ans = 0;
    for (int x : a) {
        sum += x;
        auto it = cnt.find(sum - k);   // earlier prefixes that leave exactly k
        if (it != cnt.end()) ans += it->second;
        cnt[sum]++;
    }
    return ans;
}

int main() {
    cout << subarraySum({1,1,1}, 2) << endl;    // 2
    cout << subarraySum({1,2,3}, 3) << endl;    // 2
    cout << subarraySum({1,-1,0}, 0) << endl;   // 3
    return 0;
}`,
cx:`O(n) time, O(n) space.`,
edge:[`k = 0, which is why the {0:1} seed matters`,`Negative numbers`,`Large sums: use long long`],
follow:[`Longest subarray with sum k: store the <b>first index</b> of each prefix sum instead of its count.`,`Subarray sums divisible by k: key the map by ((sum % k) + k) % k.`]},

{id:'lswr',title:'Longest Substring Without Repeating Characters',lc:3,pat:'Hashing & window',lvl:'Medium',star:1,
statement:`<p>Return the length of the longest substring with no repeated characters.</p>`,
ex:`"abcabcbb" -> 3 ("abc")
"bbbbb" -> 1
"pwwkew" -> 3 ("wke")`,
think:[`Keep a window [l, r] that is always valid (no repeats). Grow it by moving r.`,`When s[r] already appears inside the window, jump l to just past its last position. Store the last index of each character.`,`Use max(l, last[c] + 1). The last occurrence might be to the <b>left</b> of the window already, and l must never move backwards.`],
dry:`"abba"
r=0 a  l=0 len1
r=1 b  l=0 len2
r=2 b  last[b]=1 -> l=2 len1
r=3 a  last[a]=0 -> max(2,1)=2 (don't move back!) len2 -> answer 2`,
code:`#include <bits/stdc++.h>
using namespace std;

int lengthOfLongestSubstring(const string& s) {
    vector<int> last(256, -1);   // last index where each character appeared
    int best = 0, l = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        unsigned char c = s[r];
        if (last[c] >= l) l = last[c] + 1;  // repeat inside window: shrink
        last[c] = r;
        best = max(best, r - l + 1);
    }
    return best;
}

int main() {
    cout << lengthOfLongestSubstring("abcabcbb") << " "
         << lengthOfLongestSubstring("bbbbb") << " "
         << lengthOfLongestSubstring("pwwkew") << " "
         << lengthOfLongestSubstring("abba") << " "
         << lengthOfLongestSubstring("") << endl;   // 3 1 3 2 0
    return 0;
}`,
cx:`O(n) time, O(alphabet) space.`,
edge:[`"abba", where the left pointer must not move backwards`,`An empty string`,`Spaces and symbols, hence an array of 256`],
follow:[`At most k distinct characters: keep a count map and shrink while the map has more than k keys.`]},

{id:'minwin',title:'Minimum Window Substring',lc:76,pat:'Hashing & window',lvl:'Hard',star:0,
statement:`<p>Return the smallest substring of <code>s</code> that contains every character of <code>t</code>, including duplicates. Return "" if there's none.</p>`,
ex:`s="ADOBECODEBANC", t="ABC" -> "BANC"
s="a", t="aa" -> ""`,
think:[`This is the shortest-window variant: <b>expand r until the window is valid, then shrink l while it stays valid</b>, recording the best window.`,`need[c] = how many of each character t requires. missing = the total number of characters still needed.`,`When adding s[r]: if need[s[r]] &gt; 0 before decrementing, it was useful, so missing−−. Always decrement (counts can go negative for surplus characters).`,`While missing == 0, try to shrink: record the window, then remove s[l]. If need[s[l]] becomes &gt; 0, the window is broken again, so missing++.`],
code:`#include <bits/stdc++.h>
using namespace std;

string minWindow(const string& s, const string& t) {
    vector<int> need(128, 0);
    for (char c : t) need[c]++;
    int missing = t.size();             // characters of t not yet covered
    int l = 0, bestL = 0, bestLen = INT_MAX;
    for (int r = 0; r < (int)s.size(); r++) {
        if (need[s[r]] > 0) missing--;  // s[r] was actually needed
        need[s[r]]--;                   // negative = surplus copies
        while (missing == 0) {          // valid window: shrink it
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            need[s[l]]++;
            if (need[s[l]] > 0) missing++;  // removed a needed character
            l++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}

int main() {
    cout << minWindow("ADOBECODEBANC", "ABC") << endl;  // BANC
    cout << "[" << minWindow("a", "aa") << "]" << endl; // []
    cout << minWindow("aa", "aa") << endl;              // aa
    return 0;
}`,
cx:`O(|s| + |t|) time, O(1) space for a fixed alphabet.`,
edge:[`t longer than s`,`Duplicate characters in t`,`No valid window at all`]},

{id:'longcons',title:'Longest Consecutive Sequence',lc:128,pat:'Hashing & window',lvl:'Medium',star:0,
statement:`<p>Return the length of the longest run of consecutive integers in an unsorted array, in O(n).</p>`,
ex:`[100,4,200,1,3,2] -> 4  (1,2,3,4)
[0,3,7,2,5,8,4,6,0,1] -> 9`,
think:[`Sorting gives O(n log n), and the problem asks for O(n).`,`Put everything in a hash set. Only <b>start counting at the beginning of a run</b>: x is a start if x−1 isn't in the set.`,`From each start, count up while x+1 exists. Each number is visited at most twice, so it's O(n).`],
code:`#include <bits/stdc++.h>
using namespace std;

int longestConsecutive(const vector<int>& a) {
    unordered_set<int> st(a.begin(), a.end());
    int best = 0;
    for (int x : st) {
        if (st.count(x - 1)) continue;      // not the start of a run
        int len = 1;
        while (st.count(x + len)) len++;    // extend the run
        best = max(best, len);
    }
    return best;
}

int main() {
    cout << longestConsecutive({100,4,200,1,3,2}) << endl;        // 4
    cout << longestConsecutive({0,3,7,2,5,8,4,6,0,1}) << endl;    // 9
    return 0;
}`,
cx:`O(n) average time, O(n) space.`},

{id:'rotsearch',title:'Search in Rotated Sorted Array',lc:33,pat:'Binary search',lvl:'Medium',star:1,
statement:`<p>A sorted array of distinct values was rotated at an unknown pivot. Return the index of <code>target</code>, or −1, in O(log n).</p>`,
ex:`[4,5,6,7,0,1,2], target 0 -> 4
[4,5,6,7,0,1,2], target 3 -> -1`,
think:[`At any mid, <b>at least one half is sorted</b>. Compare a[lo] with a[mid] to find out which.`,`If the left half [lo..mid] is sorted and target lies within it, go left. Otherwise go right.`,`Otherwise the right half [mid..hi] is sorted. If target lies within it, go right. Otherwise go left.`],
dry:`[4,5,6,7,0,1,2] t=0
lo=0 hi=6 mid=3 (7): left 4..7 sorted, 0 not in it -> lo=4
lo=4 hi=6 mid=5 (1): a[lo]=0 <= 1 so left 0..1 sorted, 0 in it -> hi=4
lo=4 hi=4 mid=4 (0) found -> 4`,
code:`#include <bits/stdc++.h>
using namespace std;

int search(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;            // avoids overflow of lo+hi
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) {                   // left half is sorted
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                 // right half is sorted
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

int main() {
    vector<int> a = {4,5,6,7,0,1,2};
    cout << search(a, 0) << " " << search(a, 3) << " " << search(a, 4) << endl;  // 4 -1 0
    cout << search({1}, 1) << " " << search({3,1}, 1) << endl;                   // 0 1
    return 0;
}`,
cx:`O(log n) time, O(1) space.`,
edge:[`Not rotated at all`,`Two elements, which is why the ≤ in a[lo] ≤ a[mid] matters`,`Target not present`],
follow:[`With duplicates (LeetCode 81), when a[lo]==a[mid]==a[hi] you can't tell which half is sorted. Do lo++ and hi−−. The worst case becomes O(n).`,`Find the minimum (the rotation point): if a[mid] &gt; a[hi], go right; otherwise hi = mid.`]},

{id:'firstlast',title:'First and Last Position of Element',lc:34,pat:'Binary search',lvl:'Medium',star:0,
statement:`<p>In a sorted array, return [first index, last index] of <code>target</code>, or [−1, −1], in O(log n).</p>`,
ex:`[5,7,7,8,8,10], 8 -> [3,4]
[5,7,7,8,8,10], 6 -> [-1,-1]`,
think:[`Use two binary searches: lower_bound (first index ≥ target) and upper_bound (first index &gt; target).`,`first = lower_bound. last = upper_bound − 1. If first is out of range or a[first] ≠ target, return −1s.`,`Learn the <b>half-open template</b> [lo, hi) once: lo = 0, hi = n, while lo &lt; hi, if a[mid] &lt; x then lo = mid + 1, else hi = mid.`],
code:`#include <bits/stdc++.h>
using namespace std;

// first index i with a[i] >= x (or n)
int lowerBound(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1;   // answer is to the right
        else hi = mid;                  // mid could be the answer
    }
    return lo;
}

vector<int> searchRange(const vector<int>& a, int t) {
    int first = lowerBound(a, t);
    if (first == (int)a.size() || a[first] != t) return {-1, -1};
    int last = lowerBound(a, t + 1) - 1;  // upper_bound(t) - 1
    return {first, last};
}

int main() {
    vector<int> a = {5,7,7,8,8,10};
    auto r = searchRange(a, 8); cout << r[0] << " " << r[1] << endl;  // 3 4
    r = searchRange(a, 6);      cout << r[0] << " " << r[1] << endl;  // -1 -1
    return 0;
}`,
cx:`O(log n) time, O(1) space.`,
follow:[`Count the occurrences: upper_bound − lower_bound.`]},

{id:'koko',title:'Koko Eating Bananas (binary search on answer)',lc:875,pat:'Binary search',lvl:'Medium',star:0,
statement:`<p>There are piles of bananas, and Koko has h hours. Each hour she picks one pile and eats up to k bananas from it. Find the minimum integer speed k that lets her finish in time.</p>`,
ex:`piles [3,6,7,11], h=8 -> 4
piles [30,11,23,4,20], h=5 -> 30`,
think:[`Notice the <b>monotonic yes/no</b>: if speed k works, every faster speed works too. So the answers look like F F F T T T, and you binary-search for the first T.`,`Range: 1 to max(pile). At max(pile) each pile takes 1 hour, which always fits because h ≥ number of piles.`,`check(k) = sum of ceil(p / k) ≤ h. Compute the ceiling with integers: (p + k − 1) / k.`,`This template solves many "minimise the maximum" problems: ship capacity, splitting an array, painters.`],
code:`#include <bits/stdc++.h>
using namespace std;

bool canFinish(const vector<int>& piles, int h, long long k) {
    long long hours = 0;
    for (int p : piles) hours += (p + k - 1) / k;   // ceil(p / k)
    return hours <= h;
}

int minEatingSpeed(const vector<int>& piles, int h) {
    long long lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {                // find the first speed that works
        long long mid = lo + (hi - lo) / 2;
        if (canFinish(piles, h, mid)) hi = mid;   // works: try slower
        else lo = mid + 1;                        // too slow: go faster
    }
    return lo;
}

int main() {
    cout << minEatingSpeed({3,6,7,11}, 8) << endl;       // 4
    cout << minEatingSpeed({30,11,23,4,20}, 5) << endl;  // 30
    cout << minEatingSpeed({30,11,23,4,20}, 6) << endl;  // 23
    return 0;
}`,
cx:`O(n · log(max pile)) time, O(1) space.`,
follow:[`Capacity to ship packages in D days: lo = max weight, hi = total weight, check = greedily count the days.`]}
);
