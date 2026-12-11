window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'graphbasics',title:'Graph Basics: Adj List, BFS, DFS, Cycle Detection',lc:0,pat:'Graphs',lvl:'Foundation',star:1,
statement:`<p>OA aur interviews mein adjacency list graphs aksar pooche jaate hain. Yeh 4 routines paper pe likhne aane chahiye: adjacency list banana, BFS (unweighted shortest path), DFS (components), aur cycle detection (undirected parent check + directed 3-colour DFS).</p>`,
ex:`n=6, edges: 0-1, 0-2, 1-3, 2-3, 4-5 -> BFS from 0: 0,1,1,2,-1,-1 | comps: 2 | cycle: 1`,
think:[`Adjacency list: <code>vector&lt;vector&lt;int&gt;&gt; adj(n)</code>. Undirected edge dono side push karo. Space O(V + E).`,
`<b>BFS:</b> Node ko <b>queue mein push karte waqt hi visited mark karo</b>, pop karte waqt nahi — warna ek hi node kai baar queue mein chala jayega!`,
`<b>Undirected cycle:</b> DFS mein agar koi neighbour already visited hai aur woh tumhara <code>parent</code> nahi hai -> cycle pakka!`,
`<b>Directed cycle:</b> Yahan parent trick fail hoti hai. <b>3 states</b> rakho: <code>0=unvisited, 1=current path pe (visiting), 2=done</code>. Agar state 1 wala node mila (back edge) toh cycle hai!`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> bfs(const vector<vector<int>>& adj, int src) {
    vector<int> dist(adj.size(), -1);
    queue<int> q;
    dist[src] = 0; q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u])
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    return dist;
}

bool cycleUndirected(const vector<vector<int>>& adj, int u, int parent, vector<bool>& seen) {
    seen[u] = true;
    for (int v : adj[u]) {
        if (!seen[v]) { if (cycleUndirected(adj, v, u, seen)) return true; }
        else if (v != parent) return true;
    }
    return false;
}

bool cycleDirected(const vector<vector<int>>& adj, int u, vector<int>& state) {
    state[u] = 1; // current recursion stack mein
    for (int v : adj[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && cycleDirected(adj, v, state)) return true;
    }
    state[u] = 2; // poora explore ho gaya
    return false;
}

int main() {
    vector<vector<int>> adj(6);
    for (auto [a,b] : vector<pair<int,int>>{{0,1},{0,2},{1,3},{2,3},{4,5}}) {
        adj[a].push_back(b); adj[b].push_back(a);
    }
    auto d = bfs(adj, 0);
    for (int i = 0; i < 6; i++) cout << i << ":" << d[i] << " ";
    vector<bool> seen(6, false);
    cout << "| undirCyc=" << cycleUndirected(adj, 0, -1, seen) << endl;
    return 0;
}`,
cx:`O(V + E) time, O(V) extra space.`,
edge:[`Disconnected graph mein saare nodes 0..n-1 pe loop chalana zaroori hai`]},

{id:'islands',title:'Number of Islands',lc:200,pat:'Graphs',lvl:'Medium',star:1,
statement:`<p>'1' (land) aur '0' (water) ki grid mein islands gino (4-directional connectivity).</p>`,
ex:`11000 / 11000 / 00100 / 00011 -> 3`,
think:[`Jab bhi unvisited '1' mile, count++ karo aur DFS/BFS se poora island '0' mark karke dooba do (flood fill).`,
`<b>Note:</b> 1000×1000 grid of all '1's mein DFS stack overflow kar sakta hai — interview mein bolo ki bade grid pe BFS safe hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

void sink(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c);
    sink(g, r, c + 1); sink(g, r, c - 1);
}

int numIslands(vector<vector<char>> g) {
    int cnt = 0;
    for (int r = 0; r < (int)g.size(); r++)
        for (int c = 0; c < (int)g[0].size(); c++)
            if (g[r][c] == '1') { cnt++; sink(g, r, c); }
    return cnt;
}

int main() {
    cout << numIslands({{'1','1','0','0','0'},{'1','1','0','0','0'},{'0','0','1','0','0'},{'0','0','0','1','1'}}) << endl; // 3
    return 0;
}`,
cx:`O(R·C) time and worst-case recursion/queue space.`},

{id:'course2',title:'Course Schedule II (Topological Sort)',lc:210,pat:'Graphs',lvl:'Medium',star:1,
statement:`<p><code>n</code> courses aur prerequisites <code>[a, b]</code> (b pehle aana chahiye a se) diye hain. Valid course order return karo, ya empty array agar cycle ho.</p>`,
ex:`n=4, [[1,0],[2,0],[3,1],[3,2]] -> [0,1,2,3]`,
think:[`<b>Kahn's Algorithm:</b> Jin courses ka <code>indegree == 0</code> hai, unhe queue mein daalo. Pop karke order mein add karo, aur unke neighbours ka indegree-- karo. Jo 0 bane queue mein daalo.`,
`Agar final order ka size <code>&lt; n</code> hai, toh baaki courses cycle mein phanse hain -> return <code>{}</code>.`,
`<b>Edge direction dhyan se:</b> <code>[a, b]</code> ka matlab edge <code>b -> a</code>!`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> findOrder(int n, const vector<vector<int>>& pre) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (auto& p : pre) { adj[p[1]].push_back(p[0]); indeg[p[0]]++; }
    queue<int> q;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return (int)order.size() == n ? order : vector<int>{};
}

int main() {
    for (int x : findOrder(4, {{1,0},{2,0},{3,1},{3,2}})) cout << x << " ";
    cout << endl; // 0 1 2 3
    return 0;
}`,
cx:`O(V + E) time and space.`},

{id:'rotting',title:'Rotting Oranges (Multi-Source BFS)',lc:994,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>0=empty, 1=fresh, 2=rotten. Har minute rotten orange apne 4 neighbours ko rot karta hai. Kitne minutes mein sab rot honge, ya -1.</p>`,
ex:`[[2,1,1],[1,1,0],[0,1,1]] -> 4`,
think:[`Saare initial rotten oranges ek saath spread karte hain -> sabko time 0 pe queue mein daal do (Multi-Source BFS). Level-by-level chalao; fresh count 0 hone par minutes return karo.`],
code:`#include <bits/stdc++.h>
using namespace std;

int orangesRotting(vector<vector<int>> g) {
    int R = g.size(), C = g[0].size(), fresh = 0;
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] == 2) q.push({r, c});
            else if (g[r][c] == 1) fresh++;
        }
    int mins = 0, dr[] = {1,-1,0,0}, dc[] = {0,0,1,-1};
    while (!q.empty() && fresh > 0) {
        int k = q.size();
        while (k--) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] != 1) continue;
                g[nr][nc] = 2; fresh--; q.push({nr, nc});
            }
        }
        mins++;
    }
    return fresh == 0 ? mins : -1;
}

int main() {
    cout << orangesRotting({{2,1,1},{1,1,0},{0,1,1}}) << endl; // 4
    return 0;
}`,
cx:`O(R·C) time and space.`},

{id:'wordladder',title:'Word Ladder',lc:127,pat:'Graphs',lvl:'Hard',star:0,
statement:`<p>beginWord se endWord tak ek-ek letter badal ke pahunchne ki shortest sequence length batao (har intermediate word list mein hona chahiye).</p>`,
ex:`hit -> cog, [hot,dot,dog,lot,log,cog] -> 5`,
think:[`Unweighted shortest path = BFS. Poora O(N²) graph mat banao — har word ke har position pe 'a'..'z' (26 tries) lagao aur check karo dictionary set mein hai ya nahi. Queue mein daalte hi set se erase kar do.`],
code:`#include <bits/stdc++.h>
using namespace std;

int ladderLength(const string& begin, const string& end, const vector<string>& list) {
    unordered_set<string> dict(list.begin(), list.end());
    if (!dict.count(end)) return 0;
    queue<string> q; q.push(begin);
    int steps = 1;
    while (!q.empty()) {
        int k = q.size();
        while (k--) {
            string w = q.front(); q.pop();
            if (w == end) return steps;
            for (int p = 0; p < (int)w.size(); p++) {
                char orig = w[p];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    if (ch == orig) continue;
                    w[p] = ch;
                    if (dict.count(w)) { dict.erase(w); q.push(w); }
                }
                w[p] = orig;
            }
        }
        steps++;
    }
    return 0;
}

int main() {
    cout << ladderLength("hit", "cog", {"hot","dot","dog","lot","log","cog"}) << endl; // 5
    return 0;
}`,
cx:`O(N · L · 26) time, O(N · L) space.`},

{id:'dijkstra',title:'Network Delay Time (Dijkstra)',lc:743,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>Weighted directed graph mein node <code>k</code> se signal sabhi <code>n</code> nodes tak pahunchne ka minimum time batao (ya -1).</p>`,
ex:`times=[[2,1,1],[2,3,1],[3,4,1]], n=4, k=2 -> 2`,
think:[`Non-negative weights pe shortest path = <b>Dijkstra</b> (min-heap of <code>{dist, node}</code>). Lazy deletion: agar pop kiya hua <code>d > dist[u]</code> toh skip karo (purana stale entry hai). Negative weights pe Bellman-Ford chalta hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

int networkDelayTime(const vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int,int>>> adj(n + 1);
    for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
    vector<long long> dist(n + 1, LLONG_MAX);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[k] = 0; pq.push({0, k});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    long long ans = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == LLONG_MAX) return -1;
        ans = max(ans, dist[i]);
    }
    return (int)ans;
}

int main() {
    cout << networkDelayTime({{2,1,1},{2,3,1},{3,4,1}}, 4, 2) << endl; // 2
    return 0;
}`,
cx:`O((V + E) log V) time, O(V + E) space.`},

{id:'dsu',title:'Number of Provinces (Union-Find / DSU)',lc:547,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>n × n adjacency matrix diya hai. Kitne connected components (provinces) hain?</p>`,
ex:`[[1,1,0],[1,1,0],[0,0,1]] -> 2`,
think:[`Path compression + Union by size se DSU har operation lagbhag O(1) (α(n)) mein karta hai. Har successful union pe total groups 1 kam hota hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n), sz(n, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a; sz[a] += sz[b];
        return true;
    }
};

int findCircleNum(const vector<vector<int>>& m) {
    int n = m.size(), groups = n;
    DSU d(n);
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (m[i][j] && d.unite(i, j)) groups--;
    return groups;
}

int main() {
    cout << findCircleNum({{1,1,0},{1,1,0},{0,0,1}}) << endl; // 2
    return 0;
}`,
cx:`O(n² · α(n)) time, O(n) space.`},

{id:'clonegraph',title:'Clone Graph',lc:133,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>Ek connected undirected graph ki deep copy return karo.</p>`,
ex:`1--2, 2--3, 3--4, 4--1`,
think:[`Cycle ho sakti hai isliye HashMap <code>unordered_map&lt;Node*, Node*&gt; mp</code> rakho (old node -> cloned node). DFS/BFS chalao: agar node already map mein hai toh seedha uska clone return karo, warna naya clone bana ke map mein daalo aur neighbors clone karo.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct Node { int val; vector<Node*> neighbors; Node(int v) : val(v) {} };

Node* cloneDFS(Node* n, unordered_map<Node*, Node*>& mp) {
    if (!n) return nullptr;
    if (mp.count(n)) return mp[n];
    Node* cp = new Node(n->val);
    mp[n] = cp; // neighbors se pehle map mein daalo taaki cycle infinite loop na kare!
    for (Node* nb : n->neighbors) cp->neighbors.push_back(cloneDFS(nb, mp));
    return cp;
}

int main() {
    Node *a = new Node(1), *b = new Node(2);
    a->neighbors = {b}; b->neighbors = {a};
    unordered_map<Node*, Node*> mp;
    Node* c = cloneDFS(a, mp);
    cout << c->val << " " << c->neighbors[0]->val << " " << (c != a) << endl; // 1 2 1
    return 0;
}`,
cx:`O(V + E) time and space.`},

{id:'trie',title:'Implement Trie (Prefix Tree)',lc:208,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p><code>insert</code>, <code>search</code> aur <code>startsWith</code> support karne wala Trie implement karo.</p>`,
ex:`insert("apple") -> search("apple")=true, search("app")=false, startsWith("app")=true`,
think:[`Har node mein 26 child pointers aur ek <code>isEnd</code> boolean hota hai. Shared prefixes ek hi baar store hote hain, isliye har lookup sirf word length O(L) leta hai.`],
code:`#include <bits/stdc++.h>
using namespace std;

class Trie {
    struct Node { Node* ch[26] = {}; bool end = false; };
    Node* root = new Node();
public:
    void insert(const string& w) {
        Node* n = root;
        for (char c : w) {
            if (!n->ch[c - 'a']) n->ch[c - 'a'] = new Node();
            n = n->ch[c - 'a'];
        }
        n->end = true;
    }
    bool find(const string& w, bool prefixOnly = false) {
        Node* n = root;
        for (char c : w) {
            if (!n->ch[c - 'a']) return false;
            n = n->ch[c - 'a'];
        }
        return prefixOnly || n->end;
    }
};

int main() {
    Trie t; t.insert("apple");
    cout << boolalpha << t.find("apple") << " " << t.find("app") << " " << t.find("app", true) << endl; // true false true
    return 0;
}`,
cx:`O(L) per operation.`},

{id:'kth',title:'Kth Largest Element in an Array',lc:215,pat:'Heap',lvl:'Medium',star:1,
statement:`<p>Unsorted array mein kth largest element nikalo (duplicates count hote hain).</p>`,
ex:`[3,2,1,5,6,4], k=2 -> 5`,
think:[`<b>Min-heap of size k:</b> C++ mein <code>priority_queue&lt;int&gt;</code> default max-heap hota hai; <code>greater&lt;int&gt;</code> lagane se min-heap banta hai. Heap size &gt; k hone pe top (smallest) pop karte jao -> end mein top hi kth largest hoga (O(n log k)).`,
`<b>Quickselect:</b> Random pivot use karke partition karo — average O(n), worst case O(n²).`],
code:`#include <bits/stdc++.h>
using namespace std;

int findKthLargest(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : a) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
}

int quickselect(vector<int> a, int k) {
    int target = (int)a.size() - k, lo = 0, hi = (int)a.size() - 1;
    mt19937 rng(42);
    while (lo <= hi) {
        int pivIdx = uniform_int_distribution<int>(lo, hi)(rng);
        swap(a[pivIdx], a[hi]);
        int p = lo;
        for (int i = lo; i < hi; i++) if (a[i] < a[hi]) swap(a[i], a[p++]);
        swap(a[p], a[hi]);
        if (p == target) return a[p];
        if (p < target) lo = p + 1; else hi = p - 1;
    }
    return -1;
}

int main() {
    cout << findKthLargest({3,2,1,5,6,4}, 2) << " " << quickselect({3,2,1,5,6,4}, 2) << endl; // 5 5
    return 0;
}`,
cx:`Heap: O(n log k) time, O(k) space. Quickselect: O(n) average.`},

{id:'topk',title:'Top K Frequent Elements',lc:347,pat:'Heap',lvl:'Medium',star:0,
statement:`<p>Sabse zyada repeat hone wale <code>k</code> elements return karo.</p>`,
ex:`[1,1,1,2,2,3], k=2 -> [1,2]`,
think:[`Frequency map banao. Phir O(n) ke liye <b>bucket sort</b>: <code>bucket[freq]</code> mein values rakho aur highest frequency se neeche walk karke k elements le lo.`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> topKFrequent(const vector<int>& a, int k) {
    unordered_map<int,int> freq;
    for (int x : a) freq[x]++;
    vector<vector<int>> bucket(a.size() + 1);
    for (auto& [val, f] : freq) bucket[f].push_back(val);
    vector<int> res;
    for (int f = a.size(); f >= 1 && (int)res.size() < k; f--)
        for (int v : bucket[f]) {
            res.push_back(v);
            if ((int)res.size() == k) break;
        }
    return res;
}

int main() {
    for (int x : topKFrequent({1,1,1,2,2,3}, 2)) cout << x << " ";
    cout << endl; // 1 2
    return 0;
}`,
cx:`O(n) time and space.`},

{id:'mergek',title:'Merge k Sorted Lists',lc:23,pat:'Heap',lvl:'Hard',star:0,
statement:`<p>k sorted linked lists ko ek single sorted linked list mein merge karo.</p>`,
ex:`[1->4->5, 1->3->4, 2->6] -> 1->1->2->3->4->4->5->6`,
think:[`Saari k lists ke current heads ko ek <b>min-heap</b> mein rakho. Sabse chhota head pop karo, output mein jodo, aur uska <code>next</code> heap mein daalo.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t=&d; for(int x:v){t->next=new ListNode(x);t=t->next;} return d.next; }

ListNode* mergeKLists(const vector<ListNode*>& lists) {
    auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
    priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
    for (ListNode* l : lists) if (l) pq.push(l);
    ListNode dummy(0); ListNode* tail = &dummy;
    while (!pq.empty()) {
        ListNode* n = pq.top(); pq.pop();
        tail->next = n; tail = n;
        if (n->next) pq.push(n->next);
    }
    return dummy.next;
}

int main() {
    ListNode* r = mergeKLists({build({1,4,5}), build({1,3,4}), build({2,6})});
    for (; r; r = r->next) cout << r->val << " ";
    cout << endl; // 1 1 2 3 4 4 5 6
    return 0;
}`,
cx:`O(N log k) time, O(k) heap space.`},

{id:'median',title:'Find Median from Data Stream',lc:295,pat:'Heap',lvl:'Hard',star:0,
statement:`<p>Stream mein numbers aate jayenge; <code>addNum(x)</code> aur <code>findMedian()</code> support karo.</p>`,
ex:`add 1, add 2 -> 1.5; add 3 -> 2`,
think:[`Numbers ko 2 halves mein baanto: lower half ke liye <b>max-heap</b> (<code>lo</code>) aur upper half ke liye <b>min-heap</b> (<code>hi</code>). Always balance: <code>lo.size() == hi.size()</code> ya <code>lo.size() == hi.size() + 1</code>.`],
code:`#include <bits/stdc++.h>
using namespace std;

class MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
public:
    void addNum(int x) {
        lo.push(x);
        hi.push(lo.top()); lo.pop();
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    double findMedian() {
        if (lo.size() > hi.size()) return lo.top();
        return (lo.top() + (double)hi.top()) / 2.0;
    }
};

int main() {
    MedianFinder m;
    m.addNum(1); m.addNum(2); cout << m.findMedian() << " ";
    m.addNum(3); cout << m.findMedian() << endl; // 1.5 2
    return 0;
}`,
cx:`addNum: O(log n), findMedian: O(1).`}
);
