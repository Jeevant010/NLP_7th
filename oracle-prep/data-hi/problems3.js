window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'revll',title:'Reverse Linked List (Iterative + Recursive)',lc:206,pat:'Linked list',lvl:'Easy',star:0,
statement:`<p>Ek singly linked list ko reverse karke naya head return karo.</p>`,
ex:`1->2->3->4->5  ->  5->4->3->2->1`,
think:[`3 pointers rakho: <code>prev, cur, nxt</code>. <code>cur->next = prev</code> karne se pehle <code>nxt = cur->next</code> save karna mat bhoolna warna baaki list kho jayegi!`,
`Recursive version mein O(n) call stack space lagta hai — interviewer ko yeh trade-off khud batao.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t=&d; for(int x:v){t->next=new ListNode(x);t=t->next;} return d.next; }
void print(ListNode* h) { for(; h; h=h->next) cout << h->val << " "; cout << endl; }

ListNode* reverseIter(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}

ListNode* reverseRec(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* nh = reverseRec(head->next);
    head->next->next = head;
    head->next = nullptr;
    return nh;
}

int main() {
    print(reverseIter(build({1,2,3,4,5})));
    print(reverseRec(build({1,2,3})));
    return 0;
}`,
cx:`Iterative: O(n) time, O(1) space. Recursive: O(n) time, O(n) stack.`},

{id:'revk',title:'Reverse Nodes in k-Group (LC 25 + GFG Variant)',lc:25,pat:'Linked list',lvl:'Hard',star:1,pdf:1,
statement:`<p>Linked list ko <code>k</code> size ke groups mein reverse karo. <b>Interview mein zaroor poocho:</b> agar end mein <code>k</code> se kam nodes bachein toh unhe waise hi chhodna hai (LeetCode 25), ya unhe bhi reverse karna hai (GFG variant)?</p>`,
ex:`1->2->3->4->5, k=2 -> 2->1->4->3->5
1->2->3->4->5, k=3 -> 3->2->1->4->5  (GFG variant: 3->2->1->5->4)`,
think:[`<b>PDF Round 3 exact question!</b> Ek <b>dummy node</b> head ke pehle lagao taaki first group pe koi special case na bane.`,
`<code>groupPrev</code> current group se just pehle ka node hai. K steps aage badh ke <code>kth</code> dhundho. Agar kth null ho jaye (k se kam nodes bache hain), toh LC 25 mein break kar do; GFG variant mein bache nodes ko bhi reverse kar do!`,
`Group ko reverse karte waqt <code>prev = groupNext</code> se start karo taaki reversed group ka tail seedha agle group se jud jaye.`,
`Reconnect: <code>oldFirst = groupPrev->next; groupPrev->next = kth; groupPrev = oldFirst;</code>. Paper pe boxes &amp; arrows zaroor draw karo!`],
dry:`dummy -> 1 -> 2 -> 3 -> 4 -> 5, k=2
groupPrev=dummy, kth=2, groupNext=3
reverse [1,2] with prev=3 -> 2->1->3
dummy->2->1->3, groupPrev becomes 1`,
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t=&d; for(int x:v){t->next=new ListNode(x);t=t->next;} return d.next; }
void print(ListNode* h) { for(; h; h=h->next) cout << h->val << " "; cout << endl; }

// Standard LeetCode 25: leftover < k nodes waise hi rehte hain
ListNode* reverseKGroup(ListNode* head, int k, bool reverseLeftover = false) {
    if (!head || k <= 1) return head;
    ListNode dummy(0);
    dummy.next = head;
    ListNode* groupPrev = &dummy;

    while (groupPrev->next) {
        ListNode* kth = groupPrev;
        int count = 0;
        while (count < k && kth->next) { kth = kth->next; count++; }
        if (count < k && !reverseLeftover) break; // LC 25: chhod do

        ListNode* groupNext = kth->next;
        ListNode* prev = groupNext;
        ListNode* cur = groupPrev->next;
        while (cur != groupNext) {
            ListNode* nxt = cur->next;
            cur->next = prev;
            prev = cur;
            cur = nxt;
        }
        ListNode* oldFirst = groupPrev->next;
        groupPrev->next = kth;
        groupPrev = oldFirst;
    }
    return dummy.next;
}

int main() {
    print(reverseKGroup(build({1,2,3,4,5}), 3, false)); // 3 2 1 4 5 (LC 25)
    print(reverseKGroup(build({1,2,3,4,5}), 3, true));  // 3 2 1 5 4 (GFG)
    return 0;
}`,
cx:`O(n) time, O(1) space.`,
edge:[`k = 1 ya empty list`,`k == length of list`,`Leftover < k nodes (pehle interviewer se clarify karo!)`]},

{id:'lru',title:'LRU Cache',lc:146,pat:'Linked list',lvl:'Medium',star:1,
statement:`<p>Fixed capacity ka cache banao jisme <code>get(key)</code> aur <code>put(key, val)</code> dono <b>O(1)</b> mein chalein. Full hone par Least Recently Used key evict ho.</p>`,
ex:`cap=2: put(1,1) put(2,2) get(1)->1 put(3,3)[evicts 2] get(2)->-1`,
think:[`O(1) lookup ke liye <b>HashMap</b> chahiye. O(1) order change aur oldest delete ke liye <b>Doubly Linked List</b> chahiye.`,
`List ka front = Most Recently Used, back = Least Recently Used. Map mein <code>key -> list iterator</code> store karo.`,
`C++ mein <code>dq.splice(dq.begin(), dq, it)</code> O(1) mein node ko front pe le aata hai bina iterator invalidate kiye!`],
code:`#include <bits/stdc++.h>
using namespace std;

class LRUCache {
    int cap;
    list<pair<int,int>> dq;
    unordered_map<int, list<pair<int,int>>::iterator> pos;
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        dq.splice(dq.begin(), dq, it->second);
        return it->second->second;
    }
    void put(int key, int val) {
        auto it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = val;
            dq.splice(dq.begin(), dq, it->second);
            return;
        }
        if ((int)dq.size() == cap) {
            pos.erase(dq.back().first);
            dq.pop_back();
        }
        dq.push_front({key, val});
        pos[key] = dq.begin();
    }
};

int main() {
    LRUCache c(2);
    c.put(1,1); c.put(2,2); cout << c.get(1) << " ";
    c.put(3,3); cout << c.get(2) << endl; // 1 -1
    return 0;
}`,
cx:`O(1) per operation, O(capacity) space.`,
follow:[`Kai interviewers std::list ki jagah custom Node(prev, next) aur dummy head/tail likhwate hain.`]},

{id:'cycle2',title:'Linked List Cycle II (Cycle Entry Point)',lc:142,pat:'Linked list',lvl:'Medium',star:0,
statement:`<p>Agar linked list mein cycle hai toh jahan cycle start hoti hai woh node return karo, O(1) space mein.</p>`,
ex:`3->2->0->-4->(back to 2) -> node 2`,
think:[`Floyd's algorithm: slow 1 step, fast 2 steps. Agar mil gaye, toh ek pointer head pe wapas bhejo aur dono ko 1-1 step chalao. Distance proof: head se entry = F, entry se meeting = a, cycle = C. 2(F+a) = F + a + kC => F = kC - a.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };

ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next; fast = fast->next->next;
        if (slow == fast) {
            ListNode* p = head;
            while (p != slow) { p = p->next; slow = slow->next; }
            return p;
        }
    }
    return nullptr;
}

int main() {
    vector<ListNode*> n;
    for (int v : {3,2,0,-4}) n.push_back(new ListNode(v));
    for (int i = 0; i < 3; i++) n[i]->next = n[i+1];
    n[3]->next = n[1];
    cout << detectCycle(n[0])->val << endl; // 2
    return 0;
}`,
cx:`O(n) time, O(1) space.`},

{id:'addtwo',title:'Add Two Numbers (Linked Lists)',lc:2,pat:'Linked list',lvl:'Medium',star:0,
statement:`<p>Do non-negative numbers reverse-order linked list mein hain. Unka sum list form mein return karo.</p>`,
ex:`(2->4->3) + (5->6->4) = 7->0->8`,
think:[`Grade-school addition, bas loop condition mein <code>while (a || b || carry)</code> rakho taaki final carry (jaise 5+5 = 0->1) miss na ho!`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t=&d; for(int x:v){t->next=new ListNode(x);t=t->next;} return d.next; }
void print(ListNode* h) { for(; h; h=h->next) cout << h->val << " "; cout << endl; }

ListNode* addTwoNumbers(ListNode* a, ListNode* b) {
    ListNode dummy(0); ListNode* tail = &dummy;
    int carry = 0;
    while (a || b || carry) {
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
    print(addTwoNumbers(build({2,4,3}), build({5,6,4}))); // 7 0 8
    print(addTwoNumbers(build({5}), build({5})));         // 0 1
    return 0;
}`,
cx:`O(max(m, n)) time & space.`},

{id:'copylist',title:'Copy List with Random Pointer',lc:138,pat:'Linked list',lvl:'Medium',star:0,
statement:`<p>Ek linked list jisme har node ke paas <code>next</code> ke saath ek <code>random</code> pointer bhi hai, uski deep copy banao (bina HashMap ke O(1) extra space mein).</p>`,
ex:`[[7,null],[13,0],[11,4],[10,2],[1,0]]`,
think:[`HashMap old->new se O(n) space lagta hai. O(1) space ke liye 3-step interleaving trick:`,
`1) Har node <code>cur</code> ke theek baad uska clone insert karo: <code>A -> A' -> B -> B'</code>.`,
`2) Random pointers set karo: <code>cur->next->random = cur->random ? cur->random->next : nullptr</code>.`,
`3) Dono lists ko wapas alag-alag (unweave) kar do!`],
code:`#include <bits/stdc++.h>
using namespace std;

struct Node { int val; Node *next, *random; Node(int v) : val(v), next(nullptr), random(nullptr) {} };

Node* copyRandomList(Node* head) {
    if (!head) return nullptr;
    for (Node* c = head; c; c = c->next->next) {
        Node* copy = new Node(c->val);
        copy->next = c->next;
        c->next = copy;
    }
    for (Node* c = head; c; c = c->next->next)
        if (c->random) c->next->random = c->random->next;

    Node dummy(0); Node* tail = &dummy;
    for (Node* c = head; c; c = c->next) {
        Node* copy = c->next;
        c->next = copy->next;
        tail->next = copy;
        tail = copy;
    }
    return dummy.next;
}

int main() {
    Node* a = new Node(7); Node* b = new Node(13);
    a->next = b; a->random = b; b->random = a;
    Node* cp = copyRandomList(a);
    cout << cp->val << " " << cp->random->val << " " << (cp != a) << endl; // 7 13 1
    return 0;
}`,
cx:`O(n) time, O(1) auxiliary space.`},

{id:'lca',title:'Lowest Common Ancestor of a Binary Tree',lc:236,pat:'Trees',lvl:'Medium',star:1,
statement:`<p>Binary tree mein do nodes <code>p</code> aur <code>q</code> ka sabse neeche wala common ancestor return karo.</p>`,
ex:`LCA(5,1)=3, LCA(5,4)=5`,
think:[`Post-order DFS: har subtree se poochho "tumhe p ya q mila kya?".`,
`Agar <code>!root || root == p || root == q</code> toh <code>root</code> return karo.`,
`Left aur Right recurse karo. Agar <b>dono non-null</b> mile toh <code>root</code> pe p aur q alag branches mein hain -> <code>root</code> hi LCA hai! Warna jo non-null hai woh upar bhej do.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };
TreeNode* build(const vector<int>& v) {
    if (v.empty() || v[0] == -1) return nullptr;
    TreeNode* r = new TreeNode(v[0]); queue<TreeNode*> q; q.push(r); size_t i = 1;
    while (!q.empty() && i < v.size()) {
        TreeNode* n = q.front(); q.pop();
        if (i < v.size() && v[i] != -1) { n->left = new TreeNode(v[i]); q.push(n->left); } i++;
        if (i < v.size() && v[i] != -1) { n->right = new TreeNode(v[i]); q.push(n->right); } i++;
    }
    return r;
}
TreeNode* find(TreeNode* r, int x) { if (!r || r->val == x) return r; auto L = find(r->left, x); return L ? L : find(r->right, x); }

TreeNode* lca(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* L = lca(root->left, p, q);
    TreeNode* R = lca(root->right, p, q);
    if (L && R) return root;
    return L ? L : R;
}

int main() {
    TreeNode* r = build({3,5,1,6,2,0,8,-1,-1,7,4});
    cout << lca(r, find(r,5), find(r,1))->val << " " << lca(r, find(r,5), find(r,4))->val << endl; // 3 5
    return 0;
}`,
cx:`O(n) time, O(h) stack space.`,
follow:[`BST ke liye shortcut: dono chhote hain toh left jao, dono bade hain toh right jao, warna current node hi LCA hai.`]},

{id:'validbst',title:'Validate Binary Search Tree',lc:98,pat:'Trees',lvl:'Medium',star:1,
statement:`<p>Check karo ki binary tree valid BST hai ya nahi.</p>`,
ex:`[5,1,4,null,null,3,6] -> false`,
think:[`<b>Trap:</b> sirf <code>left < root < right</code> check karna galat hai! Right subtree ka har node poore ancestor chain se bada hona chahiye.`,
`Allowed range <code>(lo, hi)</code> pass karo using <code>long long</code> (taaki INT_MIN / INT_MAX nodes pe fail na ho).`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

bool valid(TreeNode* n, long long lo, long long hi) {
    if (!n) return true;
    if (n->val <= lo || n->val >= hi) return false;
    return valid(n->left, lo, n->val) && valid(n->right, n->val, hi);
}

int main() {
    TreeNode* r = new TreeNode(2); r->left = new TreeNode(1); r->right = new TreeNode(3);
    cout << boolalpha << valid(r, LLONG_MIN, LLONG_MAX) << endl; // true
    return 0;
}`,
cx:`O(n) time, O(h) space.`},

{id:'diameter',title:'Diameter of Binary Tree & Kth Smallest in BST',lc:543,pat:'Trees',lvl:'Medium',star:0,
statement:`<p>(1) Binary tree ka diameter (kisi bhi do nodes ke beech sabse lamba path in edges) nikalo. (2) BST ka kth smallest element nikalo.</p>`,
ex:`Diameter [1,2,3,4,5] -> 3   Kth smallest [3,1,4,null,2], k=1 -> 1`,
think:[`<b>Diameter:</b> har node pe <code>leftHeight + rightHeight</code> update karo aur parent ko <code>1 + max(L, R)</code> return karo.`,
`<b>Kth Smallest BST:</b> BST ka Inorder traversal strictly sorted hota hai! Iterative stack ya recursive inorder mein k count karke ruk jao.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

int height(TreeNode* n, int& best) {
    if (!n) return 0;
    int l = height(n->left, best), r = height(n->right, best);
    best = max(best, l + r);
    return 1 + max(l, r);
}
int diameterOfBinaryTree(TreeNode* root) { int best = 0; height(root, best); return best; }

int kthSmallest(TreeNode* root, int k) {
    stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (--k == 0) return cur->val;
        cur = cur->right;
    }
    return -1;
}

int main() {
    TreeNode* r = new TreeNode(3);
    r->left = new TreeNode(1); r->right = new TreeNode(4); r->left->right = new TreeNode(2);
    cout << diameterOfBinaryTree(r) << " " << kthSmallest(r, 2) << endl; // 3 2
    return 0;
}`,
cx:`O(n) time (diameter) aur O(h + k) time (kthSmallest).`},

{id:'zigzaglevel',title:'Binary Tree Zigzag Level Order',lc:103,pat:'Trees',lvl:'Medium',star:0,
statement:`<p>Level order traversal do, har level pe direction alternate karte hue (left→right, phir right→left).</p>`,
ex:`[3,9,20,null,null,15,7] -> [[3],[20,9],[15,7]]`,
think:[`Normal BFS level-size loop chalao. Array size <code>k</code> bana ke seedha index <code>leftToRight ? i : k - 1 - i</code> pe fill karo — reverse karne ki bhi zaroorat nahi!`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q; q.push(root);
    bool ltr = true;
    while (!q.empty()) {
        int k = q.size();
        vector<int> level(k);
        for (int i = 0; i < k; i++) {
            TreeNode* n = q.front(); q.pop();
            level[ltr ? i : k - 1 - i] = n->val;
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
        res.push_back(level);
        ltr = !ltr;
    }
    return res;
}

int main() {
    TreeNode* r = new TreeNode(3); r->left = new TreeNode(9); r->right = new TreeNode(20);
    for (auto& lv : zigzagLevelOrder(r)) { for (int x : lv) cout << x << " "; cout << "| "; }
    cout << endl; // 3 | 20 9 |
    return 0;
}`,
cx:`O(n) time, O(width) space.`},

{id:'serial',title:'Serialize and Deserialize Binary Tree',lc:297,pat:'Trees',lvl:'Hard',star:0,
statement:`<p>Binary tree ko string mein convert karo aur string se wapas exact tree rebuild karo.</p>`,
ex:`"1,2,#,#,3,4,#,#,5,#,#,"`,
think:[`Preorder traversal with explicit null markers (<code>"#"</code>) bina ambiguity ke structure capture kar leta hai. Deserialise mein bhi wahi preorder order follow karo.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

void ser(TreeNode* n, string& out) {
    if (!n) { out += "#,"; return; }
    out += to_string(n->val) + ",";
    ser(n->left, out);
    ser(n->right, out);
}

TreeNode* des(istringstream& in) {
    string tok;
    if (!getline(in, tok, ',') || tok == "#") return nullptr;
    TreeNode* n = new TreeNode(stoi(tok));
    n->left = des(in);
    n->right = des(in);
    return n;
}

int main() {
    TreeNode* r = new TreeNode(1); r->left = new TreeNode(2); r->right = new TreeNode(3);
    string s; ser(r, s);
    istringstream in(s);
    TreeNode* rebuilt = des(in);
    string s2; ser(rebuilt, s2);
    cout << (s == s2) << " " << s << endl;
    return 0;
}`,
cx:`O(n) time and space.`},

{id:'maxpath',title:'Binary Tree Maximum Path Sum',lc:124,pat:'Trees',lvl:'Hard',star:0,
statement:`<p>Kisi bhi connected path (root se guzarna zaroori nahi) ka maximum sum return karo. Values negative ho sakti hain.</p>`,
ex:`[-10,9,20,null,null,15,7] -> 42 (15+20+7)`,
think:[`Har node pe do cheezein hoti hain: 1) Path jo is node pe bend hota hai (<code>val + L + R</code>) — isse global <code>best</code> update karo. 2) Upar parent ko sirf ek side pass kar sakte hain (<code>val + max(L, R)</code>). Negative branch ko <code>max(0, gain)</code> se drop karo.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

int gain(TreeNode* n, int& best) {
    if (!n) return 0;
    int L = max(0, gain(n->left, best));
    int R = max(0, gain(n->right, best));
    best = max(best, n->val + L + R);
    return n->val + max(L, R);
}
int maxPathSum(TreeNode* root) { int best = INT_MIN; gain(root, best); return best; }

int main() {
    TreeNode* r = new TreeNode(-10); r->left = new TreeNode(9); r->right = new TreeNode(20);
    r->right->left = new TreeNode(15); r->right->right = new TreeNode(7);
    cout << maxPathSum(r) << endl; // 42
    return 0;
}`,
cx:`O(n) time, O(h) space.`},

{id:'buildtree',title:'Construct Tree from Preorder & Inorder',lc:105,pat:'Trees',lvl:'Medium',star:0,
statement:`<p>Unique values wale preorder aur inorder traversal se tree rebuild karo.</p>`,
ex:`pre=[3,9,20,15,7], in=[9,3,15,20,7]`,
think:[`Preorder ka pehla element root hota hai. Inorder mein uski position ke left mein left subtree aur right mein right subtree hota hai. HashMap mein inorder positions rakhne se lookup O(1) ho jata hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v) : val(v), left(nullptr), right(nullptr) {} };

TreeNode* buildHelper(const vector<int>& pre, int& preIdx, int inL, int inR, unordered_map<int,int>& pos) {
    if (inL > inR) return nullptr;
    int val = pre[preIdx++];
    TreeNode* root = new TreeNode(val);
    int m = pos[val];
    root->left = buildHelper(pre, preIdx, inL, m - 1, pos);
    root->right = buildHelper(pre, preIdx, m + 1, inR, pos);
    return root;
}

int main() {
    vector<int> pre = {3,9,20,15,7}, in = {9,3,15,20,7};
    unordered_map<int,int> pos;
    for (int i = 0; i < (int)in.size(); i++) pos[in[i]] = i;
    int idx = 0;
    TreeNode* r = buildHelper(pre, idx, 0, in.size() - 1, pos);
    cout << r->val << " " << r->left->val << " " << r->right->val << endl; // 3 9 20
    return 0;
}`,
cx:`O(n) time, O(n) space.`}
);
