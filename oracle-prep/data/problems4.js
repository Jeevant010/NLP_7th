window.PROBS = window.PROBS || [];
window.PROBS.push(
{id:'graphbasics',title:'Graph basics: adjacency list, BFS, DFS, cycle detection',lc:0,pat:'Graphs',lvl:'Foundation',star:1,
statement:`<p>Your OA had an adjacency-list graph question, so interviewers may build on it. Know these four routines well enough to write them on paper: build an adjacency list from an edge list, BFS (shortest path in an unweighted graph), DFS (connected components), and cycle detection in an <b>undirected</b> graph (parent check) and a <b>directed</b> graph (3-colour DFS).</p>`,
ex:`n = 6, undirected edges: 0-1, 0-2, 1-3, 2-3, 4-5
BFS distances from 0: 0:0 1:1 2:1 3:2 4:-1 5:-1
components: 2   undirected cycle: yes (0-1-3-2-0)
directed edges 0->1, 1->2, 2->0: cycle yes`,
think:[`Adjacency list: <code>vector&lt;vector&lt;int&gt;&gt; adj(n)</code>. For an undirected edge, push it both ways. Memory is O(V + E), compared with O(V²) for a matrix.`,`<b>BFS</b> uses a queue and visits nodes in order of distance, so the first time you reach a node is via a shortest path (in an unweighted graph). Mark nodes visited when you <b>push</b> them, not when you pop them, or nodes get queued twice.`,`<b>DFS</b> uses recursion (or a stack). Call it from every unvisited node; the number of calls is the number of components.`,`Undirected cycle: during DFS, meeting an already-visited neighbour <b>that isn't your parent</b> means there's a cycle.`,`Directed cycle: the parent trick doesn't work. Use 3 states: 0 = unvisited, 1 = on the current path, 2 = finished. Reaching a node in state 1 is a back edge, which means a cycle. (Or use Kahn's topological sort and check whether every node got processed.)`],
code:`#include <bits/stdc++.h>
using namespace std;

// ---------- BFS: shortest distances in an unweighted graph ----------
vector<int> bfs(const vector<vector<int>>& adj, int src) {
    vector<int> dist(adj.size(), -1);
    queue<int> q;
    dist[src] = 0; q.push(src);                  // mark when pushing
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u])
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    return dist;
}

// ---------- DFS: mark everything reachable ----------
void dfs(const vector<vector<int>>& adj, int u, vector<bool>& seen) {
    seen[u] = true;
    for (int v : adj[u]) if (!seen[v]) dfs(adj, v, seen);
}

// ---------- undirected cycle: visited neighbour that is not the parent ----------
bool cycleUndirected(const vector<vector<int>>& adj, int u, int parent, vector<bool>& seen) {
    seen[u] = true;
    for (int v : adj[u]) {
        if (!seen[v]) { if (cycleUndirected(adj, v, u, seen)) return true; }
        else if (v != parent) return true;       // back edge
    }
    return false;
}

// ---------- directed cycle: 3-colour DFS ----------
bool cycleDirected(const vector<vector<int>>& adj, int u, vector<int>& state) {
    state[u] = 1;                                // on current path
    for (int v : adj[u]) {
        if (state[v] == 1) return true;          // back edge to the path
        if (state[v] == 0 && cycleDirected(adj, v, state)) return true;
    }
    state[u] = 2;                                // fully explored
    return false;
}

int main() {
    int n = 6;
    vector<pair<int,int>> edges = {{0,1},{0,2},{1,3},{2,3},{4,5}};
    vector<vector<int>> adj(n);
    for (auto [a, b] : edges) { adj[a].push_back(b); adj[b].push_back(a); }  // undirected

    vector<int> d = bfs(adj, 0);
    for (int i = 0; i < n; i++) cout << i << ":" << d[i] << " ";
    cout << endl;                                // 0:0 1:1 2:1 3:2 4:-1 5:-1

    vector<bool> seen(n, false); int comps = 0;
    for (int i = 0; i < n; i++) if (!seen[i]) { dfs(adj, i, seen); comps++; }
    cout << "components " << comps << endl;      // 2

    vector<bool> s2(n, false); bool cyc = false;
    for (int i = 0; i < n && !cyc; i++) if (!s2[i]) cyc = cycleUndirected(adj, i, -1, s2);
    cout << "undirected cycle " << cyc << endl;  // 1

    vector<vector<int>> dg(3);
    dg[0] = {1}; dg[1] = {2}; dg[2] = {0};
    vector<int> st(3, 0);
    cout << "directed cycle " << cycleDirected(dg, 0, st) << endl;  // 1
    return 0;
}`,
cx:`Every routine is O(V + E) time and O(V) extra space.`,
edge:[`Disconnected graph: loop over every node as a starting point`,`Self-loops and parallel edges`,`Nodes numbered from 1: size the list n + 1`],
follow:[`When would you use an adjacency matrix? For a dense graph, or when you need O(1) "is there an edge?" checks (Floyd–Warshall).`,`Is the graph bipartite? 2-colour it with BFS; an edge between two nodes of the same colour means no.`,`BFS vs DFS memory: BFS holds a whole level (the width), DFS holds the recursion depth.`]},

{id:'islands',title:'Number of Islands',lc:200,pat:'Graphs',lvl:'Medium',star:1,
statement:`<p>In a grid of '1' (land) and '0' (water), count the islands. Land connects only horizontally and vertically.</p>`,
ex:`11000
11000
00100
00011   -> 3`,
think:[`Each cell is a node with up to 4 neighbours. An island is a connected component.`,`Scan the grid. When you find unvisited land, count one island, then flood-fill it with DFS or BFS so it isn't counted again.`,`Mark visited cells in place ('1' → '0') to save memory. Say out loud that this modifies the input, and offer a visited array if they'd rather you didn't.`],
code:`#include <bits/stdc++.h>
using namespace std;

void sink(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size()) return;
    if (g[r][c] != '1') return;
    g[r][c] = '0';                  // visited
    sink(g, r + 1, c); sink(g, r - 1, c);
    sink(g, r, c + 1); sink(g, r, c - 1);
}

int numIslands(vector<vector<char>> g) {
    int count = 0;
    for (int r = 0; r < (int)g.size(); r++)
        for (int c = 0; c < (int)g[0].size(); c++)
            if (g[r][c] == '1') { count++; sink(g, r, c); }  // new island
    return count;
}

int main() {
    vector<vector<char>> g = {
        {'1','1','0','0','0'},
        {'1','1','0','0','0'},
        {'0','0','1','0','0'},
        {'0','0','0','1','1'}};
    cout << numIslands(g) << endl;   // 3
    return 0;
}`,
cx:`O(R·C) time. O(R·C) worst-case recursion depth: a 1000×1000 grid of all land can overflow the stack, so use BFS there.`,
follow:[`Max area of an island: make the DFS return its size.`,`Islands added one at a time (Number of Islands II): Union-Find.`,`Count distinct island shapes: record the DFS path ("RDLU…") as a signature.`]},

{id:'course2',title:'Course Schedule II (topological sort)',lc:210,pat:'Graphs',lvl:'Medium',star:1,
statement:`<p>There are n courses, and <code>prerequisites[i] = [a, b]</code> means b must be taken before a. Return a valid order, or an empty array if it's impossible (there's a cycle).</p>`,
ex:`n=4, [[1,0],[2,0],[3,1],[3,2]] -> [0,1,2,3] (or [0,2,1,3])
n=2, [[1,0],[0,1]] -> []`,
think:[`"Before" relations form a directed graph, and the order you want is a <b>topological order</b>.`,`Kahn's algorithm: a course with in-degree 0 has no remaining prerequisites, so it can be taken now. Put all such courses in a queue.`,`Pop a course, add it to the order, and decrement the in-degree of each course that depends on it. Any that reach 0 join the queue.`,`If the order has fewer than n courses, the rest are stuck in a cycle.`,`<b>Watch the edge direction:</b> [a, b] means the edge goes b → a.`],
dry:`n=4 edges 0->1, 0->2, 1->3, 2->3   indeg [0,1,1,2]
queue [0]       pop 0 -> order [0]; indeg 1->0, 2->0  queue [1,2]
pop 1 -> [0,1]; indeg 3->1
pop 2 -> [0,1,2]; indeg 3->0 queue [3]
pop 3 -> [0,1,2,3]  size 4 == n -> valid`,
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> findOrder(int n, const vector<vector<int>>& prereq) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (auto& p : prereq) {          // [a, b] : b -> a
        adj[p[1]].push_back(p[0]);
        indeg[p[0]]++;
    }
    queue<int> q;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);   // all of v's prereqs done
    }
    if ((int)order.size() < n) return {};     // cycle
    return order;
}

int main() {
    for (int x : findOrder(4, {{1,0},{2,0},{3,1},{3,2}})) cout << x << " ";
    cout << endl;                                        // 0 1 2 3
    cout << findOrder(2, {{1,0},{0,1}}).size() << endl;  // 0 (impossible)
    return 0;
}`,
cx:`O(V + E) time and space.`,
follow:[`The DFS version: push each node in post-order, then reverse the list. Detect cycles with the 3-colour states.`,`Minimum number of semesters: BFS level by level, where each level is one semester.`,`Alien dictionary: compare adjacent words to get letter orderings, then topologically sort them.`]},

{id:'rotting',title:'Rotting Oranges (multi-source BFS)',lc:994,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>In a grid, 0 = empty, 1 = fresh orange, 2 = rotten orange. Each minute, rotten oranges rot their 4 neighbours. Return the minutes until no fresh orange remains, or −1 if that never happens.</p>`,
ex:`[[2,1,1],[1,1,0],[0,1,1]] -> 4
[[2,1,1],[0,1,1],[1,0,1]] -> -1`,
think:[`All rotten oranges spread <b>at the same time</b>, so put all of them in the queue at time 0. That's a multi-source BFS.`,`Process the queue level by level. Each level is one minute.`,`Count the fresh oranges at the start and decrement as they rot. If any remain at the end, return −1.`],
code:`#include <bits/stdc++.h>
using namespace std;

int orangesRotting(vector<vector<int>> g) {
    int R = g.size(), C = g[0].size(), fresh = 0;
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] == 2) q.push({r, c});   // every source at time 0
            else if (g[r][c] == 1) fresh++;
        }
    int minutes = 0;
    int dr[] = {1,-1,0,0}, dc[] = {0,0,1,-1};
    while (!q.empty() && fresh > 0) {
        int k = q.size();                       // one BFS level = one minute
        for (int i = 0; i < k; i++) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] != 1) continue;
                g[nr][nc] = 2;                  // rot it now (acts as visited)
                fresh--;
                q.push({nr, nc});
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}

int main() {
    cout << orangesRotting({{2,1,1},{1,1,0},{0,1,1}}) << endl;  // 4
    cout << orangesRotting({{2,1,1},{0,1,1},{1,0,1}}) << endl;  // -1
    cout << orangesRotting({{0,2}}) << endl;                    // 0
    return 0;
}`,
cx:`O(R·C) time and space.`,
follow:[`01 Matrix (distance to the nearest 0): the same pattern, with every 0 as a source.`]},

{id:'wordladder',title:'Word Ladder',lc:127,pat:'Graphs',lvl:'Hard',star:0,
statement:`<p>Transform beginWord into endWord by changing one letter at a time. Every intermediate word must be in the word list. Return the number of words in the shortest sequence, or 0 if there's none.</p>`,
ex:`hit -> cog, list [hot,dot,dog,lot,log,cog] -> 5 (hit,hot,dot,dog,cog)`,
think:[`Words are nodes, and an edge joins words that differ by one letter. "Shortest" in an unweighted graph means BFS.`,`Don't build the whole graph. For each word, generate its neighbours by trying all 26 letters at every position and keeping only the ones in the dictionary set: L × 26 checks per word.`,`Remove a word from the set when you enqueue it. That marks it visited.`],
code:`#include <bits/stdc++.h>
using namespace std;

int ladderLength(const string& begin, const string& end, const vector<string>& list) {
    unordered_set<string> dict(list.begin(), list.end());
    if (!dict.count(end)) return 0;
    queue<string> q; q.push(begin);
    int steps = 1;
    while (!q.empty()) {
        int k = q.size();
        for (int i = 0; i < k; i++) {
            string w = q.front(); q.pop();
            if (w == end) return steps;
            for (int p = 0; p < (int)w.size(); p++) {
                char orig = w[p];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    if (ch == orig) continue;
                    w[p] = ch;
                    if (dict.count(w)) { dict.erase(w); q.push(w); }  // visit once
                }
                w[p] = orig;                     // restore
            }
        }
        steps++;
    }
    return 0;
}

int main() {
    cout << ladderLength("hit", "cog", {"hot","dot","dog","lot","log","cog"}) << endl;  // 5
    cout << ladderLength("hit", "cog", {"hot","dot","dog","lot","log"}) << endl;        // 0
    return 0;
}`,
cx:`O(N · L · 26) time, where N is the number of words and L their length. O(N · L) space.`,
follow:[`Bidirectional BFS: expand from both ends, always from the smaller frontier. It cuts the work dramatically.`]},

{id:'dijkstra',title:'Network Delay Time (Dijkstra)',lc:743,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>A signal is sent from node k through weighted directed edges (u, v, w). Return the time for all n nodes to receive it, or −1 if some node can't be reached.</p>`,
ex:`times [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2 -> 2`,
think:[`Each node's arrival time is its shortest-path distance from k. The answer is the largest of those distances.`,`Weights are non-negative, so use <b>Dijkstra</b>: always settle the closest unsettled node next, using a min-heap of (distance, node).`,`<b>Lazy deletion:</b> when you pop an entry whose distance is larger than dist[node], skip it. It's out of date.`,`Negative weights break Dijkstra. Use Bellman–Ford instead (relax all edges V−1 times).`],
code:`#include <bits/stdc++.h>
using namespace std;

int networkDelayTime(const vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int,int>>> adj(n + 1);           // nodes 1..n
    for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
    vector<long long> dist(n + 1, LLONG_MAX);
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[k] = 0; pq.push({0, k});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;                      // stale entry
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    long long ans = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == LLONG_MAX) return -1;            // unreachable
        ans = max(ans, dist[i]);
    }
    return (int)ans;
}

int main() {
    cout << networkDelayTime({{2,1,1},{2,3,1},{3,4,1}}, 4, 2) << endl;  // 2
    cout << networkDelayTime({{1,2,1}}, 2, 2) << endl;                  // -1
    return 0;
}`,
cx:`O((V + E) log V) time, O(V + E) space.`,
follow:[`Cheapest flights with at most K stops: run Bellman–Ford for K+1 rounds (copy the distance array each round), or BFS over (node, stops).`,`Path with minimum effort: Dijkstra where a path's cost is the max edge on it rather than the sum.`]},

{id:'dsu',title:'Number of Provinces (Union-Find)',lc:547,pat:'Graphs',lvl:'Medium',star:0,
statement:`<p>Given an n × n adjacency matrix of cities, where isConnected[i][j] = 1 means directly connected, count the groups of connected cities.</p>`,
ex:`[[1,1,0],[1,1,0],[0,0,1]] -> 2`,
think:[`DFS works, but this is the cleanest place to show <b>Union-Find</b>.`,`Each city starts as its own group. For each connection, unite the two groups. Every successful union reduces the count by 1.`,`Path compression (find makes each node point straight at its root) plus union by size gives nearly O(1) per operation.`],
code:`#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) {                          // root with path compression
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;              // already in one group
        if (sz[a] < sz[b]) swap(a, b);         // attach smaller under larger
        parent[b] = a; sz[a] += sz[b];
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
    cout << findCircleNum({{1,1,0},{1,1,0},{0,0,1}}) << endl;  // 2
    cout << findCircleNum({{1,0,0},{0,1,0},{0,0,1}}) << endl;  // 3
    return 0;
}`,
cx:`O(n² · α(n)) for the matrix, effectively O(n²).`,
follow:[`Redundant connection: the first edge whose unite() returns false creates a cycle.`,`Kruskal's minimum spanning tree: sort the edges by weight and unite them greedily.`]},

{id:'kth',title:'Kth Largest Element in an Array',lc:215,pat:'Heap',lvl:'Medium',star:1,
statement:`<p>Return the kth largest element (in sorted order, so duplicates count).</p>`,
ex:`[3,2,1,5,6,4], k=2 -> 5
[3,2,3,1,2,4,5,5,6], k=4 -> 4`,
think:[`Sorting is O(n log n). The interviewer will ask for better.`,`Keep a <b>min-heap of size k</b>. Its top is the smallest of the k largest elements seen so far, which is exactly the kth largest. That's O(n log k).`,`Quickselect averages O(n): partition around a pivot as in quicksort, but recurse into only one side. Mention it, and its O(n²) worst case.`],
code:`#include <bits/stdc++.h>
using namespace std;

int findKthLargest(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;   // min-heap
    for (int x : a) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();   // drop the smallest: keep k largest
    }
    return pq.top();
}

// Quickselect alternative (average O(n))
int quickselect(vector<int> a, int k) {
    int target = a.size() - k;             // index in ascending order
    int lo = 0, hi = a.size() - 1;
    while (true) {
        int pivot = a[hi], p = lo;         // Lomuto partition
        for (int i = lo; i < hi; i++) if (a[i] < pivot) swap(a[i], a[p++]);
        swap(a[p], a[hi]);
        if (p == target) return a[p];
        if (p < target) lo = p + 1; else hi = p - 1;
    }
}

int main() {
    cout << findKthLargest({3,2,1,5,6,4}, 2) << " " << quickselect({3,2,1,5,6,4}, 2) << endl;   // 5 5
    cout << findKthLargest({3,2,3,1,2,4,5,5,6}, 4) << " " << quickselect({3,2,3,1,2,4,5,5,6}, 4) << endl;  // 4 4
    return 0;
}`,
cx:`Heap: O(n log k) time, O(k) space. Quickselect: O(n) average, O(n²) worst.`,
follow:[`Is priority_queue&lt;int&gt; a min-heap or a max-heap? A max-heap. greater&lt;int&gt; makes it a min-heap.`,`Kth largest in a stream (LeetCode 703): keep the same size-k min-heap as numbers arrive.`]},

{id:'topk',title:'Top K Frequent Elements',lc:347,pat:'Heap',lvl:'Medium',star:0,
statement:`<p>Return the k most frequent elements.</p>`,
ex:`[1,1,1,2,2,3], k=2 -> [1,2]`,
think:[`First count the frequencies with a hash map.`,`Then you need the k largest counts. Use a min-heap of (count, value) of size k: O(n log k).`,`Bucket sort is O(n): bucket[f] holds the values with frequency f. Walk the buckets from the highest frequency down until you have k values.`],
code:`#include <bits/stdc++.h>
using namespace std;

vector<int> topKFrequent(const vector<int>& a, int k) {
    unordered_map<int,int> freq;
    for (int x : a) freq[x]++;
    // bucket sort by frequency: O(n)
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
    cout << endl;   // 1 2
    return 0;
}`,
cx:`O(n) time with buckets, O(n) space.`},

{id:'mergek',title:'Merge k Sorted Lists',lc:23,pat:'Heap',lvl:'Hard',star:0,
statement:`<p>Merge k sorted linked lists into one sorted list.</p>`,
ex:`[1->4->5, 1->3->4, 2->6] -> 1->1->2->3->4->4->5->6`,
think:[`At each step the next output node is the smallest among the current heads of the k lists. Keep those heads in a <b>min-heap</b>.`,`Pop the smallest, append it to the output, and push its next node.`,`Alternative: merge the lists in pairs, like merge sort. That's also O(N log k).`],
code:`#include <bits/stdc++.h>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
ListNode* build(const vector<int>& v) { ListNode d(0); ListNode* t = &d; for (int x : v) { t->next = new ListNode(x); t = t->next; } return d.next; }

ListNode* mergeKLists(vector<ListNode*> lists) {
    auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };  // min-heap
    priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
    for (ListNode* l : lists) if (l) pq.push(l);
    ListNode dummy(0); ListNode* tail = &dummy;
    while (!pq.empty()) {
        ListNode* n = pq.top(); pq.pop();
        tail->next = n; tail = n;           // take the smallest head
        if (n->next) pq.push(n->next);      // its successor joins the heap
    }
    return dummy.next;
}

int main() {
    ListNode* r = mergeKLists({build({1,4,5}), build({1,3,4}), build({2,6})});
    for (; r; r = r->next) cout << r->val << " ";
    cout << endl;   // 1 1 2 3 4 4 5 6
    return 0;
}`,
cx:`O(N log k) time, where N is the total number of nodes. O(k) heap space.`},

{id:'median',title:'Find Median from Data Stream',lc:295,pat:'Heap',lvl:'Hard',star:0,
statement:`<p>Support <code>addNum(x)</code> and <code>findMedian()</code> as numbers arrive one by one.</p>`,
ex:`add 1, add 2 -> median 1.5; add 3 -> median 2`,
think:[`Split the numbers into two halves: a <b>max-heap</b> for the lower half and a <b>min-heap</b> for the upper half.`,`Keep them balanced: the lower half has the same number of elements as the upper half, or one more.`,`The median is lower.top(), or the average of the two tops when the sizes are equal.`],
code:`#include <bits/stdc++.h>
using namespace std;

class MedianFinder {
    priority_queue<int> lo;                              // max-heap: lower half
    priority_queue<int, vector<int>, greater<int>> hi;   // min-heap: upper half
public:
    void addNum(int x) {
        lo.push(x);
        hi.push(lo.top()); lo.pop();       // move the largest of lo to hi
        if (hi.size() > lo.size()) {       // keep lo >= hi in size
            lo.push(hi.top()); hi.pop();
        }
    }
    double findMedian() {
        if (lo.size() > hi.size()) return lo.top();
        return (lo.top() + (double)hi.top()) / 2.0;
    }
};

int main() {
    MedianFinder m;
    m.addNum(1); m.addNum(2); cout << m.findMedian() << " ";  // 1.5
    m.addNum(3);              cout << m.findMedian() << endl; // 2
    return 0;
}`,
cx:`addNum O(log n), findMedian O(1).`},

{id:'restoreip',title:'Restore IP Addresses',lc:93,pat:'Backtracking',lvl:'Medium',star:1,
statement:`<p>Given a string of digits, return every valid IPv4 address you can form by inserting 3 dots. Each part must be 0–255 with no leading zeros ("0" is fine, "01" isn't).</p>`,
ex:`"25525511135" -> ["255.255.11.135","255.255.111.35"]
"0000" -> ["0.0.0.0"]
"101023" -> ["1.0.10.23","1.0.102.3","10.1.0.23","10.10.2.3","101.0.2.3"]`,
think:[`It's a sequence of choices: for each of the 4 parts, take 1, 2 or 3 digits. That's backtracking: choose, recurse, undo.`,`<b>The pruning rules are where the marks are:</b> a part with a leading zero and length &gt; 1 is invalid (stop trying longer parts). A part &gt; 255 is invalid (stop, since longer parts are only bigger).`,`Remaining-length prune: with r parts left, the remaining characters must number between r and 3r.`,`Base case: after 4 parts, record the address only if every character has been used.`,`Complexity: at most 3⁴ = 81 paths, so it's O(1) for fixed-size input.`],
dry:`"0000": part1 "0" (can't take "00": leading zero) -> part2 "0" -> part3 "0" -> part4 "0" -> used all -> "0.0.0.0"`,
code:`#include <bits/stdc++.h>
using namespace std;

void backtrack(const string& s, int i, int parts, string cur, vector<string>& res) {
    int left = s.size() - i;
    if (parts == 4) {                                   // 4 parts placed
        if (left == 0) res.push_back(cur.substr(0, cur.size() - 1));  // drop trailing '.'
        return;
    }
    int need = 4 - parts;
    if (left < need || left > 3 * need) return;         // can't fit: prune
    for (int len = 1; len <= 3 && i + len <= (int)s.size(); len++) {
        string part = s.substr(i, len);
        if (len > 1 && part[0] == '0') break;           // leading zero
        if (stoi(part) > 255) break;                    // too big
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
    cout << endl;  // 255.255.11.135 255.255.111.35
    for (auto& ip : restoreIpAddresses("0000")) cout << ip << " ";
    cout << endl;  // 0.0.0.0
    for (auto& ip : restoreIpAddresses("101023")) cout << ip << " ";
    cout << endl;  // 1.0.10.23 1.0.102.3 10.1.0.23 10.10.2.3 101.0.2.3
    return 0;
}`,
cx:`O(3⁴) paths, each building a string of at most 15 characters, so O(1) for valid input lengths.`,
edge:[`A string longer than 12 or shorter than 4 has no answers`,`Zeros inside parts, such as "010010"`],
follow:[`Iterative version: three nested loops for the three dot positions, then validate all four parts.`,`Validate a given IP string (LeetCode 468): split on '.' and apply the same rules.`]},

{id:'sudoku',title:'Sudoku Solver: backtracking, then WITHOUT backtracking',lc:37,pat:'Backtracking',lvl:'Hard',star:1,
statement:`<p>Fill a 9×9 board (where '.' is empty) so that every row, column and 3×3 box contains 1–9 exactly once. Last year's Round 3 asked for it <b>without backtracking</b>. Learn both versions and the honest trade-off between them.</p>`,
ex:`5 3 . | . 7 . | . . .         5 3 4 | 6 7 8 | 9 1 2
6 . . | 1 9 5 | . . .   ->    6 7 2 | 1 9 5 | 3 4 8
. 9 8 | . . . | . 6 .         1 9 8 | 3 4 2 | 5 6 7   ...`,
think:[`<b>Bitmasks for speed:</b> rows[r], cols[c] and boxes[b] are 10-bit masks where bit d is set if digit d is used. Box index = (r/3)·3 + c/3. The candidates for a cell are the bits in none of its three masks.`,`<b>Version 1, backtracking:</b> find an empty cell, try each candidate, place it, recurse; if that fails, undo it. Improve it by choosing the empty cell with the <b>fewest candidates</b> first (minimum remaining values), which cuts the search tree enormously.`,`<b>Version 2, constraint propagation with no guessing:</b> repeat two logical rules until the board stops changing. <i>Naked single</i>: a cell with exactly one candidate gets that digit. <i>Hidden single</i>: if a digit fits in only one cell of a row, column or box, it goes there.`,`These two rules solve every puzzle that can be solved by logic alone, which covers most newspaper and interview puzzles. For the hardest puzzles they get stuck. Then you either add stronger rules (naked pairs, pointing pairs) or make one guess, and a guess is backtracking.`,`<b>What to tell the senior interviewer:</b> "Pure propagation is deterministic, polynomial per pass and never undoes anything. It's complete for logic-solvable puzzles but not for all of them. Sudoku is NP-complete in general, so a fully general solver needs search. I'd use propagation first and fall back to MRV backtracking."`],
code:`#include <bits/stdc++.h>
using namespace std;
using Board = vector<vector<char>>;

int rowM[9], colM[9], boxM[9];                       // bit d = digit d used
int boxOf(int r, int c) { return (r / 3) * 3 + c / 3; }
int candidates(int r, int c) { return ~(rowM[r] | colM[c] | boxM[boxOf(r, c)]) & 0x3FE; } // bits 1..9
void setD(Board& b, int r, int c, int d)   { b[r][c] = '0' + d; rowM[r] |= 1 << d; colM[c] |= 1 << d; boxM[boxOf(r, c)] |= 1 << d; }
void unsetD(Board& b, int r, int c, int d) { b[r][c] = '.';     rowM[r] &= ~(1 << d); colM[c] &= ~(1 << d); boxM[boxOf(r, c)] &= ~(1 << d); }
void init(Board& b) {
    memset(rowM, 0, sizeof rowM); memset(colM, 0, sizeof colM); memset(boxM, 0, sizeof boxM);
    for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) if (b[r][c] != '.') setD(b, r, c, b[r][c] - '0');
}

// ---------- Version 1: backtracking with "fewest candidates first" ----------
bool solveBT(Board& b) {
    int br = -1, bc = -1, bestCount = 10;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (b[r][c] == '.') {
                int cnt = __builtin_popcount(candidates(r, c));
                if (cnt < bestCount) { bestCount = cnt; br = r; bc = c; }
            }
    if (br == -1) return true;                         // no empty cell: solved
    int m = candidates(br, bc);
    for (int d = 1; d <= 9; d++) {
        if (!(m >> d & 1)) continue;
        setD(b, br, bc, d);                             // choose
        if (solveBT(b)) return true;                    // explore
        unsetD(b, br, bc, d);                           // un-choose
    }
    return false;                                       // dead end
}

// ---------- Version 2: constraint propagation, never undoes a move ----------
bool solveNoBT(Board& b) {
    bool changed = true;
    while (changed) {
        changed = false;
        // Rule 1: naked single - a cell with exactly one candidate
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (b[r][c] != '.') continue;
                int m = candidates(r, c);
                if (m == 0) return false;                       // contradiction
                if (__builtin_popcount(m) == 1) { setD(b, r, c, __builtin_ctz(m)); changed = true; }
            }
        // Rule 2: hidden single - a digit with only one possible cell in a unit
        for (int t = 0; t < 3; t++)                 // 0 = row, 1 = column, 2 = box
            for (int u = 0; u < 9; u++)
                for (int d = 1; d <= 9; d++) {
                    int count = 0, lr = -1, lc = -1; bool placed = false;
                    for (int k = 0; k < 9; k++) {
                        int r = (t == 0) ? u : (t == 1) ? k : (u / 3) * 3 + k / 3;
                        int c = (t == 0) ? k : (t == 1) ? u : (u % 3) * 3 + k % 3;
                        if (b[r][c] == '0' + d) { placed = true; break; }
                        if (b[r][c] == '.' && (candidates(r, c) >> d & 1)) { count++; lr = r; lc = c; }
                    }
                    if (!placed && count == 1) { setD(b, lr, lc, d); changed = true; }
                }
    }
    for (auto& row : b) for (char ch : row) if (ch == '.') return false;  // stuck: needs a guess
    return true;
}

Board parse(const vector<string>& g) { Board b(9); for (int i = 0; i < 9; i++) b[i] = vector<char>(g[i].begin(), g[i].end()); return b; }
void show(const Board& b) { for (auto& r : b) cout << string(r.begin(), r.end()) << endl; }

int main() {
    vector<string> g = {"53..7....","6..195...",".98....6.","8...6...3","4..8.3..1",
                        "7...2...6",".6....28.","...419..5","....8..79"};
    Board a = parse(g); init(a);
    cout << "propagation solved: " << solveNoBT(a) << endl;   // 1
    show(a);                                                  // 534678912 ...
    Board b = parse(g); init(b);
    cout << "backtracking solved: " << solveBT(b) << endl;    // 1
    cout << (a == b ? "same answer" : "different") << endl;   // same answer
    return 0;
}`,
cx:`Propagation: each pass is 81 cells + 3·9·9·9 unit checks, and at most 81 passes, so O(1) for a fixed board. Backtracking: exponential in the worst case, but tiny in practice with the fewest-candidates heuristic.`,
edge:[`An invalid starting board: propagation finds a cell with 0 candidates and returns false`,`A puzzle that needs a guess: propagation returns false with the board partly filled. Say that's expected.`],
follow:[`Valid Sudoku (LeetCode 36): one pass, checking each digit against the row, column and box masks.`,`How would you generalise to n² × n²? The same masks, with a bitset of size n².`,`Dancing Links (Algorithm X) is the fastest exact solver, but it's still search.`]},

{id:'nqueens',title:'N-Queens',lc:51,pat:'Backtracking',lvl:'Hard',star:0,
statement:`<p>Place n queens on an n×n board so that no two attack each other. Return all the boards.</p>`,
ex:`n=4 -> [".Q..","...Q","Q...","..Q."], ["..Q.","Q...","...Q",".Q.."]
n=1 -> ["Q"]`,
think:[`Each row gets exactly one queen, so place them row by row and choose a column for each.`,`A column is safe if no queen uses it, its "\\" diagonal (r − c is constant) or its "/" diagonal (r + c is constant).`,`Keep three boolean arrays so each safety check is O(1): cols[n], d1[2n] indexed by r − c + n − 1, and d2[2n] indexed by r + c.`,`Place, recurse to the next row, then remove the queen. That's backtracking.`],
code:`#include <bits/stdc++.h>
using namespace std;

int n;
vector<string> board;
vector<bool> colUsed, d1, d2;
vector<vector<string>> res;

void place(int r) {
    if (r == n) { res.push_back(board); return; }     // all rows filled
    for (int c = 0; c < n; c++) {
        if (colUsed[c] || d1[r - c + n - 1] || d2[r + c]) continue;  // attacked
        board[r][c] = 'Q';
        colUsed[c] = d1[r - c + n - 1] = d2[r + c] = true;
        place(r + 1);
        board[r][c] = '.';                                           // undo
        colUsed[c] = d1[r - c + n - 1] = d2[r + c] = false;
    }
}

vector<vector<string>> solveNQueens(int N) {
    n = N; res.clear();
    board.assign(n, string(n, '.'));
    colUsed.assign(n, false); d1.assign(2 * n, false); d2.assign(2 * n, false);
    place(0);
    return res;
}

int main() {
    auto sols = solveNQueens(4);
    cout << sols.size() << " solutions" << endl;              // 2 solutions
    for (auto& row : sols[0]) cout << row << endl;            // .Q.. ...Q Q... ..Q.
    cout << solveNQueens(8).size() << endl;                   // 92
    return 0;
}`,
cx:`O(n!) time in the worst case. O(n) for the recursion and the arrays.`,
follow:[`Count only (N-Queens II): drop the board and return counts. With bitmasks it's very fast.`]},

{id:'genparen',title:'Generate Parentheses',lc:22,pat:'Backtracking',lvl:'Medium',star:0,
statement:`<p>Generate every well-formed combination of n pairs of parentheses.</p>`,
ex:`n=3 -> ["((()))","(()())","(())()","()(())","()()()"]`,
think:[`Build the string one character at a time, using only <b>valid prefixes</b>, so no invalid string is ever produced.`,`You can add '(' if open &lt; n. You can add ')' if close &lt; open.`,`When the length reaches 2n, record the string. The number of results is the Catalan number C(n).`],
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
    cout << endl;   // ((())) (()()) (())() ()(()) ()()()
    return 0;
}`,
cx:`O(4ⁿ / √n) results (Catalan), each built in O(n).`},

{id:'subsets',title:'Subsets and Permutations',lc:78,pat:'Backtracking',lvl:'Medium',star:0,
statement:`<p>Generate every subset of distinct numbers (LeetCode 78) and every permutation (LeetCode 46). These two templates cover most "generate all" questions.</p>`,
ex:`subsets [1,2,3] -> [] [1] [1,2] [1,2,3] [1,3] [2] [2,3] [3]
permutations [1,2,3] -> 123 132 213 231 312 321`,
think:[`<b>Subsets:</b> every node of the recursion tree is an answer. Loop i from start, choose a[i], recurse with i + 1, then undo. With duplicates, sort first and skip a[i] == a[i−1] when i &gt; start.`,`<b>Permutations:</b> every position can hold any unused element. Keep a used[] array and record when the current list has n elements.`,`Bitmask version of subsets: for mask in 0..2ⁿ−1, bit i set means a[i] is included. Fine for n ≤ 20.`],
code:`#include <bits/stdc++.h>
using namespace std;

void subsets(const vector<int>& a, int start, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);                          // every node is a subset
    for (int i = start; i < (int)a.size(); i++) {
        cur.push_back(a[i]);
        subsets(a, i + 1, cur, out);             // only look forward: no repeats
        cur.pop_back();
    }
}

void perms(const vector<int>& a, vector<bool>& used, vector<int>& cur, vector<vector<int>>& out) {
    if (cur.size() == a.size()) { out.push_back(cur); return; }
    for (int i = 0; i < (int)a.size(); i++) {
        if (used[i]) continue;
        used[i] = true; cur.push_back(a[i]);
        perms(a, used, cur, out);
        cur.pop_back(); used[i] = false;         // undo
    }
}

int main() {
    vector<int> a = {1,2,3}, cur;
    vector<vector<int>> out;
    subsets(a, 0, cur, out);
    for (auto& s : out) { cout << "["; for (int x : s) cout << x; cout << "] "; }
    cout << endl;                                // [] [1] [12] [123] [13] [2] [23] [3]
    out.clear(); vector<bool> used(3, false);
    perms(a, used, cur, out);
    for (auto& p : out) { for (int x : p) cout << x; cout << " "; }
    cout << endl;                                // 123 132 213 231 312 321
    return 0;
}`,
cx:`Subsets: O(2ⁿ · n). Permutations: O(n! · n).`,
follow:[`Combination Sum (reuse allowed): recurse with i instead of i + 1, and stop when the sum exceeds the target.`,`Word Search: DFS on the grid, marking a cell '#' while it's on the path and restoring it afterwards.`]}
);
