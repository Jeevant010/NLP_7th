window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'revll',title:'Reverse Linked List (iterative + recursive)',lc:206,pat:'Linked list',lvl:'Easy',star:0,
statement:`<p>Reverse a singly linked list and return the new head.</p>`,
ex:`1->2->3->4->5  ->  5->4->3->2->1`,
think:[`You need three pointers: prev, cur and next. At each node, point cur→next back at prev, then move all three forward.`,`<b>Save next before you overwrite cur→next</b>, or you lose the rest of the list.`,`Recursive version: reverse the rest, then make head→next→next = head and head→next = nullptr. It uses O(n) stack space, so say so.`],
dry:`prev=null cur=1
1: next=2, 1->null, prev=1, cur=2
2: next=3, 2->1,    prev=2, cur=3
3: next=null, 3->2, prev=3, cur=null -> return 3 (3->2->1)`,
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };

ListNode* build(const vector<int>& v) {          // helper: vector -> list
    ListNode dummy(0); ListNode* t = &dummy;
    for (int x : v) { t->next = new ListNode(x); t = t->next; }
    return dummy.next;
}
void print(ListNode* h) { for (; h; h = h->next) cout << h->val << " "; cout << endl; }

ListNode* reverseIter(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur) {
        ListNode* nxt = cur->next;  // 1. save the rest
        cur->next = prev;           // 2. flip the link
        prev = cur;                 // 3. advance prev
        cur = nxt;                  // 4. advance cur
    }
    return prev;                    // prev is the new head
}

ListNode* reverseRec(ListNode* head) {
    if (!head || !head->next) return head;   // 0 or 1 node
    ListNode* newHead = reverseRec(head->next);
    head->next->next = head;                 // the node after head points back
    head->next = nullptr;
    return newHead;
}

int main() {
    print(reverseIter(build({1,2,3,4,5})));  // 5 4 3 2 1
    print(reverseRec(build({1,2,3})));       // 3 2 1
    print(reverseIter(build({})));           // (empty line)
    return 0;
}`,
cx:`Iterative: O(n) time, O(1) space. Recursive: O(n) time, O(n) stack.`,
follow:[`Reverse only positions m..n (LeetCode 92): walk to m−1, then repeatedly move the next node to the front of the sub-list.`,`Check whether a list is a palindrome: find the middle with slow/fast pointers, reverse the second half, then compare.`]},

{id:'revk',title:'Reverse Nodes in k-Group',lc:25,pat:'Linked list',lvl:'Hard',star:1,
statement:`<p>Reverse the nodes of the list k at a time. If fewer than k nodes remain at the end, leave them as they are.</p>`,
ex:`1->2->3->4->5, k=2 -> 2->1->4->3->5
1->2->3->4->5, k=3 -> 3->2->1->4->5`,
think:[`Use a <b>dummy</b> node before the head so the first group needs no special case.`,`groupPrev = the node before the current group. Walk k steps to find the group's kth node. If it doesn't exist, stop.`,`Reverse the group the usual way, with its tail pointing to groupNext = kth→next.`,`Reconnect: groupPrev→next = kth (the new first node). The old first node is now the group's tail, so it becomes the next groupPrev.`,`Draw boxes and arrows on paper. Interviewers expect you to.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t = &d; for (int x : v) { t->next = new ListNode(x); t = t->next; } return d.next; }
void print(ListNode* h) { for (; h; h = h->next) cout << h->val << " "; cout << endl; }

ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0);
    dummy.next = head;
    ListNode* groupPrev = &dummy;
    while (true) {
        // 1. find the kth node of this group
        ListNode* kth = groupPrev;
        for (int i = 0; i < k && kth; i++) kth = kth->next;
        if (!kth) break;                         // fewer than k left: stop
        ListNode* groupNext = kth->next;

        // 2. reverse the group; the first node will point to groupNext
        ListNode* prev = groupNext;
        ListNode* cur = groupPrev->next;
        while (cur != groupNext) {
            ListNode* nxt = cur->next;
            cur->next = prev;
            prev = cur;
            cur = nxt;
        }

        // 3. reconnect: old first node is now the group's tail
        ListNode* oldFirst = groupPrev->next;
        groupPrev->next = kth;
        groupPrev = oldFirst;
    }
    return dummy.next;
}

int main() {
    print(reverseKGroup(build({1,2,3,4,5}), 2));  // 2 1 4 3 5
    print(reverseKGroup(build({1,2,3,4,5}), 3));  // 3 2 1 4 5
    print(reverseKGroup(build({1,2}), 1));        // 1 2
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`k = 1 leaves the list unchanged`,`k equal to the length reverses the whole list`,`A leftover group shorter than k stays in order`]},

{id:'lru',title:'LRU Cache',lc:146,pat:'Linked list',lvl:'Medium',star:1,
statement:`<p>Design a cache with a fixed capacity. <code>get(key)</code> returns the value or −1. <code>put(key, value)</code> inserts or updates. When the cache is full, evict the least recently used key. Both must be O(1).</p>`,
ex:`cap=2: put(1,1) put(2,2) get(1)=1 put(3,3) [evicts 2] get(2)=-1
put(4,4) [evicts 1] get(1)=-1 get(3)=3 get(4)=4`,
think:[`You need O(1) lookup, which means a hash map. You also need O(1) "move to most recent" and "remove the oldest", which means a doubly linked list ordered by recency.`,`The map stores key → the list node (an iterator). The front of the list is the most recently used, and the back is the least.`,`get: if the key exists, move its node to the front and return its value.`,`put: if the key exists, update it and move it to the front. Otherwise, if the cache is full, erase the back node and its map entry. Then push the new node to the front.`,`In C++, <code>list::splice</code> moves a node in O(1) without invalidating iterators. Mention that.`],
dry:`cap 2
put(1,1): list [1]
put(2,2): list [2,1]
get(1):   list [1,2] -> 1
put(3,3): full, evict back (2): list [3,1]
get(2):   -1`,
code:`#include <bits/stdc++.h>
using namespace std;

class LRUCache {
    int cap;
    list<pair<int,int>> dq;   // (key, value); front = most recently used
    unordered_map<int, list<pair<int,int>>::iterator> pos;  // key -> node
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        dq.splice(dq.begin(), dq, it->second);  // move node to front, O(1)
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = pos.find(key);
        if (it != pos.end()) {                  // update existing key
            it->second->second = value;
            dq.splice(dq.begin(), dq, it->second);
            return;
        }
        if ((int)dq.size() == cap) {            // full: evict the LRU (back)
            pos.erase(dq.back().first);
            dq.pop_back();
        }
        dq.push_front({key, value});
        pos[key] = dq.begin();
    }
};

int main() {
    LRUCache c(2);
    c.put(1, 1); c.put(2, 2);
    cout << c.get(1) << " ";   // 1
    c.put(3, 3);               // evicts key 2
    cout << c.get(2) << " ";   // -1
    c.put(4, 4);               // evicts key 1
    cout << c.get(1) << " " << c.get(3) << " " << c.get(4) << endl;  // -1 3 4
    return 0;
}`,
cx:`O(1) per operation, O(capacity) space.`,
edge:[`put on an existing key must update it and refresh its position, and must not evict anything`,`Capacity 1`],
follow:[`Write it with your own Node struct (prev, next) and dummy head and tail nodes. Some interviewers want to see the pointer work rather than std::list.`,`Thread safety: put a mutex around get and put, or shard the cache.`,`LFU cache: a map of frequency → list, plus a minFreq tracker.`]},

{id:'cycle2',title:'Linked List Cycle II (find the cycle start)',lc:142,pat:'Linked list',lvl:'Medium',star:0,
statement:`<p>Return the node where the cycle begins, or null if there's no cycle. Use O(1) memory.</p>`,
ex:`3->2->0->-4->(back to 2)  ->  node 2`,
think:[`Floyd's algorithm: slow moves 1 step and fast moves 2. If they ever meet, there's a cycle.`,`Then move one pointer back to the head and advance both 1 step at a time. They meet at the cycle's start.`,`Why it works: let the distance from the head to the start be F, and let the meeting point be a steps into the cycle of length C. Fast has travelled twice as far as slow, so F + a is a multiple of C. Walking F more steps from the meeting point brings you to the start.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };

ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {                 // inside the cycle
            ListNode* p = head;
            while (p != slow) { p = p->next; slow = slow->next; }
            return p;                       // cycle start
        }
    }
    return nullptr;                         // fast hit the end: no cycle
}

int main() {
    vector<ListNode*> n;
    for (int v : {3, 2, 0, -4}) n.push_back(new ListNode(v));
    for (int i = 0; i + 1 < 4; i++) n[i]->next = n[i + 1];
    n[3]->next = n[1];                      // cycle back to node with value 2
    ListNode* s = detectCycle(n[0]);
    cout << (s ? s->val : -999) << endl;    // 2
    ListNode* single = new ListNode(1);
    cout << (detectCycle(single) ? "cycle" : "no cycle") << endl;  // no cycle
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
follow:[`Length of the cycle: after meeting, keep one pointer fixed and count the steps until the other returns.`,`Middle of a list: when fast reaches the end, slow is in the middle.`]},

{id:'addtwo',title:'Add Two Numbers (lists)',lc:2,pat:'Linked list',lvl:'Medium',star:0,
statement:`<p>Two non-negative numbers are stored as linked lists with their digits in <b>reverse</b> order. Return their sum as a list in the same format.</p>`,
ex:`(2->4->3) + (5->6->4) = 7->0->8   (342 + 465 = 807)`,
think:[`It's grade-school addition. The digits are already least-significant first.`,`Loop while either list still has nodes <b>or</b> there's a carry left. Forgetting the final carry is the classic bug: 5 + 5 must give 0→1.`,`A dummy head saves a special case for the first node.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t = &d; for (int x : v) { t->next = new ListNode(x); t = t->next; } return d.next; }
void print(ListNode* h) { for (; h; h = h->next) cout << h->val << " "; cout << endl; }

ListNode* addTwoNumbers(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    int carry = 0;
    while (a || b || carry) {               // carry keeps the loop alive
        int sum = carry;
        if (a) { sum += a->val; a = a->next; }
        if (b) { sum += b->val; b = b->next; }
        carry = sum / 10;
        tail->next = new ListNode(sum % 10);
        tail = tail->next;
    }
    return dummy.next;
}

int main() {
    print(addTwoNumbers(build({2,4,3}), build({5,6,4})));  // 7 0 8
    print(addTwoNumbers(build({5}), build({5})));          // 0 1
    print(addTwoNumbers(build({9,9,9}), build({1})));      // 0 0 0 1
    return 0;
}`,
cx:`O(max(m, n)) time, O(max(m, n)) for the output.`,
follow:[`Digits stored most-significant first (LeetCode 445): push both onto stacks, or reverse the lists first.`]},

{id:'lca',title:'Lowest Common Ancestor of a Binary Tree',lc:236,pat:'Trees',lvl:'Medium',star:1,
statement:`<p>Given a binary tree (not necessarily a BST) and two nodes p and q, return their lowest common ancestor: the deepest node that has both as descendants. A node counts as its own descendant.</p>`,
ex:`        3
      /   \\
     5     1
    / \\   / \\
   6   2 0   8
      / \\
     7   4
LCA(5,1) = 3     LCA(5,4) = 5     LCA(7,8) = 3`,
think:[`Ask each subtree: "did you find p or q?" Then combine the answers on the way back up (post-order).`,`If root is null, p or q, return root.`,`Recurse left and right. If <b>both</b> return non-null, p and q are on different sides, so root is the LCA.`,`Otherwise return whichever side is non-null: it holds both nodes, or the one found so far.`,`For a <b>BST</b> there's a shortcut: if both values are smaller, go left; if both are larger, go right; otherwise the current node is the answer.`],
dry:`LCA(7, 8) at 3:
 left(5): left(6)=null, right(2): left(7)=7, right(4)=null -> 7 ; so 5 returns 7
 right(1): left(0)=null, right(8)=8 -> 1 returns 8
 both non-null at 3 -> answer 3`,
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

// Build from level order; -1 means null
TreeNode* build(const vector<int>& v) {
    if (v.empty() || v[0] == -1) return nullptr;
    TreeNode* root = new TreeNode(v[0]);
    queue<TreeNode*> q; q.push(root);
    size_t i = 1;
    while (!q.empty() && i < v.size()) {
        TreeNode* n = q.front(); q.pop();
        if (i < v.size() && v[i] != -1) { n->left = new TreeNode(v[i]); q.push(n->left); } i++;
        if (i < v.size() && v[i] != -1) { n->right = new TreeNode(v[i]); q.push(n->right); } i++;
    }
    return root;
}
TreeNode* find(TreeNode* r, int x) { if (!r || r->val == x) return r; TreeNode* L = find(r->left, x); return L ? L : find(r->right, x); }

TreeNode* lca(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;  // found one (or nothing)
    TreeNode* L = lca(root->left, p, q);
    TreeNode* R = lca(root->right, p, q);
    if (L && R) return root;      // p and q split here
    return L ? L : R;             // pass up whichever side found something
}

int main() {
    TreeNode* r = build({3,5,1,6,2,0,8,-1,-1,7,4});
    cout << lca(r, find(r,5), find(r,1))->val << " "    // 3
         << lca(r, find(r,5), find(r,4))->val << " "    // 5
         << lca(r, find(r,7), find(r,8))->val << endl;  // 3
    return 0;
}`,
cx:`O(n) time, O(h) recursion stack, where h is the tree height.`,
edge:[`One node is an ancestor of the other: return the ancestor`,`p == q`,`A skewed tree has h = n, so mention the stack depth`],
follow:[`What if p or q might not be in the tree? Count how many you actually found, and return null unless both were found.`,`Nodes with parent pointers: this becomes the "intersection of two lists" problem.`,`Many LCA queries: binary lifting, O(log n) per query.`]},

{id:'validbst',title:'Validate Binary Search Tree',lc:98,pat:'Trees',lvl:'Medium',star:1,
statement:`<p>Check whether a binary tree is a valid BST: every node in the left subtree is less than the node, and every node in the right subtree is greater.</p>`,
ex:`[2,1,3] -> true
[5,1,4,null,null,3,6] -> false (4 is in 5's right subtree but 4 < 5)`,
think:[`<b>The trap:</b> checking only node.left &lt; node &lt; node.right is wrong. A node deep in the right subtree must still be greater than every ancestor it went right from.`,`Pass down an allowed range (lo, hi). Going left narrows hi to the node's value. Going right narrows lo.`,`Use long long bounds so nodes equal to INT_MIN or INT_MAX don't break the check.`,`Alternative: an in-order traversal of a BST is strictly increasing. Keep track of the previous value.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };
TreeNode* build(const vector<int>& v) {
    if (v.empty() || v[0] == -1) return nullptr;
    TreeNode* root = new TreeNode(v[0]); queue<TreeNode*> q; q.push(root); size_t i = 1;
    while (!q.empty() && i < v.size()) { TreeNode* n = q.front(); q.pop();
        if (i < v.size() && v[i] != -1) { n->left = new TreeNode(v[i]); q.push(n->left); } i++;
        if (i < v.size() && v[i] != -1) { n->right = new TreeNode(v[i]); q.push(n->right); } i++; }
    return root;
}

bool valid(TreeNode* n, long long lo, long long hi) {
    if (!n) return true;
    if (n->val <= lo || n->val >= hi) return false;     // outside allowed range
    return valid(n->left, lo, n->val)                   // left: must be < val
        && valid(n->right, n->val, hi);                 // right: must be > val
}
bool isValidBST(TreeNode* root) { return valid(root, LLONG_MIN, LLONG_MAX); }

int main() {
    cout << boolalpha
         << isValidBST(build({2,1,3})) << " "                 // true
         << isValidBST(build({5,1,4,-1,-1,3,6})) << " "       // false
         << isValidBST(build({5,4,6,-1,-1,3,7})) << endl;     // false (3 < 5 in right subtree)
    return 0;
}`,
cx:`O(n) time, O(h) space.`,
follow:[`Kth smallest in a BST: in-order traversal, stopping at the kth node.`,`Recover a BST where two nodes were swapped: find the two inversions in the in-order sequence.`]},

{id:'zigzaglevel',title:'Binary Tree Zigzag Level Order',lc:103,pat:'Trees',lvl:'Medium',star:0,
statement:`<p>Return the level-order traversal, alternating direction on each level: left→right, then right→left, and so on.</p>`,
ex:`[3,9,20,null,null,15,7] -> [[3],[20,9],[15,7]]`,
think:[`Use a normal BFS with the <b>level-size loop</b>: k = q.size(), then process exactly k nodes. That keeps the levels separate.`,`Fill the level array by index: position i when going left to right, or k−1−i when going right to left. No reversing needed.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };
TreeNode* build(const vector<int>& v) {
    if (v.empty() || v[0] == -1) return nullptr;
    TreeNode* root = new TreeNode(v[0]); queue<TreeNode*> q; q.push(root); size_t i = 1;
    while (!q.empty() && i < v.size()) { TreeNode* n = q.front(); q.pop();
        if (i < v.size() && v[i] != -1) { n->left = new TreeNode(v[i]); q.push(n->left); } i++;
        if (i < v.size() && v[i] != -1) { n->right = new TreeNode(v[i]); q.push(n->right); } i++; }
    return root;
}

vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q; q.push(root);
    bool leftToRight = true;
    while (!q.empty()) {
        int k = q.size();                  // nodes in this level
        vector<int> level(k);
        for (int i = 0; i < k; i++) {
            TreeNode* n = q.front(); q.pop();
            int idx = leftToRight ? i : k - 1 - i;   // place by direction
            level[idx] = n->val;
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
        res.push_back(level);
        leftToRight = !leftToRight;
    }
    return res;
}

int main() {
    for (auto& lv : zigzagLevelOrder(build({3,9,20,-1,-1,15,7}))) {
        for (int x : lv) cout << x << " ";
        cout << "| ";
    }
    cout << endl;   // 3 | 20 9 | 15 7 |
    return 0;
}`,
cx:`O(n) time, O(width) queue space.`,
follow:[`Right side view: the last node of each level.`,`Maximum width of a binary tree: index nodes as 2i and 2i+1, and the width is last − first + 1 per level.`]},

{id:'serial',title:'Serialize and Deserialize Binary Tree',lc:297,pat:'Trees',lvl:'Hard',star:0,
statement:`<p>Convert a tree to a string, and back again, without losing its structure.</p>`,
ex:`[1,2,3,null,null,4,5] -> "1,2,#,#,3,4,#,#,5,#,#," -> same tree`,
think:[`A pre-order walk with <b>explicit null markers</b> ("#") describes the structure exactly. Without the markers, a single traversal is ambiguous.`,`Serialise: write val, recurse left, recurse right. Write "#" for null.`,`Deserialise: read the tokens in the same order. If the token is "#", return null. Otherwise create the node, then build its left and its right subtrees.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

void ser(TreeNode* n, string& out) {
    if (!n) { out += "#,"; return; }        // null marker
    out += to_string(n->val) + ",";
    ser(n->left, out);
    ser(n->right, out);
}
string serialize(TreeNode* root) { string s; ser(root, s); return s; }

TreeNode* des(istringstream& in) {
    string tok;
    if (!getline(in, tok, ',')) return nullptr;
    if (tok == "#") return nullptr;
    TreeNode* n = new TreeNode(stoi(tok));
    n->left = des(in);                      // same order as serialize
    n->right = des(in);
    return n;
}
TreeNode* deserialize(const string& s) { istringstream in(s); return des(in); }

int main() {
    TreeNode* r = new TreeNode(1);
    r->left = new TreeNode(2); r->right = new TreeNode(3);
    r->right->left = new TreeNode(4); r->right->right = new TreeNode(5);
    string s = serialize(r);
    cout << s << endl;                       // 1,2,#,#,3,4,#,#,5,#,#,
    cout << serialize(deserialize(s)) << endl;  // same string again
    return 0;
}`,
cx:`O(n) time and space for both directions.`,
follow:[`Building from preorder + inorder (no null markers): the first preorder value is the root, and its position in inorder splits the left and right subtrees. Use a hash map of inorder positions for O(n).`,`For a BST, preorder alone is enough because the value bounds rebuild the structure.`]},

{id:'maxpath',title:'Binary Tree Maximum Path Sum',lc:124,pat:'Trees',lvl:'Hard',star:0,
statement:`<p>A path is any sequence of connected nodes, and it doesn't have to pass through the root. Return the maximum sum over all paths. Values can be negative.</p>`,
ex:`[1,2,3] -> 6
[-10,9,20,null,null,15,7] -> 42 (15 + 20 + 7)`,
think:[`Each node does two different jobs.`,`(1) It can be the <b>top</b> of a path that bends through it: left gain + node + right gain. Use this to update the global answer.`,`(2) It can <b>pass one branch up</b> to its parent: node + max(left gain, right gain). That's the return value, because a path can't fork.`,`Take each gain as max(0, child's gain): a negative branch should be dropped.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

int best;
int gain(TreeNode* n) {
    if (!n) return 0;
    int L = max(0, gain(n->left));        // ignore negative branches
    int R = max(0, gain(n->right));
    best = max(best, n->val + L + R);     // path that bends at n
    return n->val + max(L, R);            // path continuing upward: one side only
}
int maxPathSum(TreeNode* root) { best = INT_MIN; gain(root); return best; }

int main() {
    TreeNode* r = new TreeNode(-10);
    r->left = new TreeNode(9); r->right = new TreeNode(20);
    r->right->left = new TreeNode(15); r->right->right = new TreeNode(7);
    cout << maxPathSum(r) << endl;             // 42
    cout << maxPathSum(new TreeNode(-3)) << endl;  // -3
    return 0;
}`,
cx:`O(n) time, O(h) space.`,
edge:[`All negative values: start best at INT_MIN, not 0`],
follow:[`Diameter of a binary tree uses the same idea with heights instead of sums.`]},

{id:'buildtree',title:'Construct Tree from Preorder and Inorder',lc:105,pat:'Trees',lvl:'Medium',star:0,
statement:`<p>Given the preorder and inorder traversals of a tree with unique values, rebuild the tree.</p>`,
ex:`preorder [3,9,20,15,7], inorder [9,3,15,20,7] -> [3,9,20,null,null,15,7]`,
think:[`The first value in preorder is the root.`,`Find the root in inorder: everything to its left is the left subtree, and everything to its right is the right subtree. That tells you the left subtree's size.`,`Recurse with index ranges. Don't copy arrays. A hash map of value → inorder index makes each lookup O(1).`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

unordered_map<int,int> pos;   // value -> index in inorder
int preIdx;

TreeNode* build(const vector<int>& pre, int inL, int inR) {
    if (inL > inR) return nullptr;
    int rootVal = pre[preIdx++];             // next preorder value is the root
    TreeNode* root = new TreeNode(rootVal);
    int m = pos[rootVal];                    // split point in inorder
    root->left = build(pre, inL, m - 1);     // left first: matches preorder
    root->right = build(pre, m + 1, inR);
    return root;
}

void printPost(TreeNode* n) { if (!n) return; printPost(n->left); printPost(n->right); cout << n->val << " "; }

int main() {
    vector<int> pre = {3,9,20,15,7}, in = {9,3,15,20,7};
    for (int i = 0; i < (int)in.size(); i++) pos[in[i]] = i;
    preIdx = 0;
    TreeNode* r = build(pre, 0, in.size() - 1);
    printPost(r); cout << endl;   // postorder check: 9 15 7 20 3
    return 0;
}`,
cx:`O(n) time, O(n) space.`}
);
