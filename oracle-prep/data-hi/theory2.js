window.TH = window.TH || {};
window.TH.dbms = [
{q:'1. File System ke bajaye DBMS kyun? Three-Schema Architecture & Data Independence',a:`<ul><li>Flat files mein redundancy, inconsistency, no concurrent locking, no atomic crash recovery, aur no ad-hoc query engine hota hai. DBMS yeh sab solve karta hai.</li><li><b>3 Levels:</b> External (user views) → Conceptual (logical tables/constraints) → Internal (physical files/indexes).</li><li><b>Logical Data Independence:</b> Conceptual schema badlo (naya column) bina views/app tode. <b>Physical Data Independence:</b> Storage/indexes badlo bina logical schema chhede.</li></ul>`},
{q:'2. Keys: Super, Candidate, Primary, Alternate, Foreign, Composite, Surrogate',a:`<ul><li><b>Super key:</b> koi bhi column set jo row uniquely identify kare. <b>Candidate key:</b> minimal super key. <b>Primary key:</b> chosen candidate key (NOT NULL, 1 per table). Baaki candidates = <b>Alternate keys</b>.</li><li><b>Foreign key:</b> referential integrity (ON DELETE CASCADE / SET NULL / RESTRICT). <b>Surrogate key:</b> system-generated ID (sequence/identity) natural mutable key (email) ki jagah.</li></ul>`},
{q:'3. ER Model se Tables mein Conversion',a:`<p>Entity → Table. Multivalued attribute → alag table. <b>1:N</b> → N side pe FK. <b>M:N</b> → junction table with composite PK. <b>1:1</b> → FK + UNIQUE ya merge. Weak entity ki PK mein owner ki key shamil hoti hai.</p>`},
{q:'4. Functional Dependencies, Closure & Candidate Keys (Worked)',a:`<p>R(A,B,C,D,E) with A→B, B→C, CD→E: Jo attributes kabhi RHS pe nahi aate (<b>A aur D</b>) woh har candidate key mein honge. AD⁺ = {A,B,C,D,E} -> <b>AD akeli candidate key</b> hai! A→B partial dependency hai (2NF fail), B→C transitive (3NF fail).</p>`},
{q:'5. Normalization (1NF se BCNF) + Lossless & Dependency Preservation',a:`<ul><li><b>1NF:</b> atomic values (no arrays/lists). <b>2NF:</b> 1NF + no partial dependency (non-prime attribute depends on PART of candidate key). <b>3NF:</b> 2NF + no transitive dependency (har X→A ke liye X superkey ho YA A prime ho). <b>BCNF:</b> har X→A ke liye X superkey hona hi chahiye!</li><li><b>Lossless join:</b> R1∩R2 kam se kam ek table ki key ho. 3NF hamesha lossless + dependency-preserving dono de sakta hai; BCNF kabhi-kabhi dependency preservation chhod deta hai.</li></ul>`},
{q:'6. ACID Properties aur Database Unhe Implement Kaise Karta Hai',a:`<ul><li><b>Atomicity (All or nothing):</b> <b>Undo segments/logs</b> se rollback/crash ke waqt uncommitted changes revert hote hain.</li><li><b>Consistency:</b> Constraints (PK, FK, CHECK, triggers) + app logic valid state preserve karti hai.</li><li><b>Isolation:</b> <b>Locks + MVCC</b> ensure karte hain ki concurrent transactions interfere na karein.</li><li><b>Durability:</b> <b>Write-Ahead Logging (WAL / Redo logs)</b> — <code>COMMIT</code> tabhi return hota hai jab Oracle ka <b>LGWR</b> redo log disk pe flush kar de (data blocks baad mein likhe ja sakte hain!).</li></ul>`},
{q:'7. Read Anomalies (Timelines ke Saath)',a:`<ul><li><b>Dirty Read:</b> Uncommitted change padha jo baad mein rollback ho gaya.</li><li><b>Non-Repeatable Read:</b> Ek hi row do baar padhi aur beech mein kisi ne update+commit kar diya -> alag value mili.</li><li><b>Phantom Read:</b> Same range query (<code>WHERE dept=10</code>) dobara chalayi aur beech mein kisi ne nayi row insert+commit kar di -> nayi row dikhi.</li><li><b>Lost Update:</b> T1 aur T2 dono ne stock=10 padha aur 9 likh diya (hona 8 chahiye tha). Fix: <code>SELECT ... FOR UPDATE</code>, optimistic locking (version), ya atomic <code>UPDATE SET stock = stock - 1</code>.</li></ul>`},
{q:'8. Isolation Levels & Oracle ka Default Behaviour',a:`<div class="scroll"><table><thead><tr><th>Level</th><th>Dirty</th><th>Non-repeatable</th><th>Phantom</th></tr></thead><tbody>
<tr><td>Read Uncommitted</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Read Committed (<b>Oracle Default!</b>)</td><td>No</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Repeatable Read (MySQL InnoDB default)</td><td>No</td><td>No</td><td>Yes*</td></tr>
<tr><td>Serializable</td><td>No</td><td>No</td><td>No</td></tr></tbody></table></div><p>Oracle MVCC ki wajah se kabhi dirty reads nahi deta! Oracle Serializable mein agar koi aur transaction aapke start ke baad same row modify kar de, toh <b>ORA-08177: can't serialize access</b> aata hai.</p>`},
{q:'9. Locking: S/X Locks, 2PL, Deadlocks & Row-Level Granularity',a:`<p>Shared (read) compatible hain; Exclusive (write) sabse conflict karta hai. <b>Strict 2PL</b> X-locks ko commit tak hold karta hai -> conflict serializable + no cascading aborts. Deadlock: wait-for graph mein cycle detect karke ek victim rollback karo (Oracle <b>ORA-00060</b>) ya wait-die/wound-wait timestamps. Oracle hamesha <b>row-level locking</b> karta hai aur kabhi table-lock escalate nahi karta!</p>`},
{q:'10. Conflict vs View Serializability; Recoverable Schedules',a:`<p>Different transactions ke operations same item pe hon aur kam se kam ek write ho (RW, WR, WW) -> conflict. Precedence graph mein <b>koi cycle nahi</b> = Conflict Serializable! View serializability blind writes handle karti hai (NP-complete).</p>`},
{q:'11. MVCC aur Oracle Undo Segments (Important!)',a:`<p>Har query apne start time ke <b>SCN (System Change Number)</b> ka consistent snapshot dekhti hai. Agar koi block uske baad change ho gaya ho, toh Oracle <b>undo segments</b> se purana version rebuild kar deta hai! Isliye <b>Readers never block writers, writers never block readers</b>. Agar undo overwrite ho jaye lambi query ke dauran -> <b>ORA-01555: snapshot too old</b>.</p>`},
{q:'12. Recovery: WAL, Checkpoints & ARIES',a:`<p>WAL rule: log record pehle disk pe, phir data page. <b>ARIES</b> 3 phases: <b>Analysis</b> (dirty pages + active txns) → <b>Redo</b> (repeat history) → <b>Undo</b> (uncommitted roll back with CLRs). Oracle mein <b>SMON</b> instance recovery karta hai.</p>`},
{q:'13. Indexing: B+ Tree Internals & Fan-Out Calculation',a:`<p>Internal nodes mein sirf keys + child pointers (high fan-out = kam height!), jabki <b>saare data/ROWID pointers leaf nodes mein</b> hote hain aur leaves ek linked list se jude hote hain (fast range scans!). 8KB block with 16B entry = ~500 fan-out -> 3 levels mein 500³ = 125M rows sirf 3–4 disk I/O mein mil jati hain! Hash index sirf <code>=</code> ke liye hota hai, range/ORDER BY ke liye nahi.</p>`},
{q:'14. Index Types: Clustered (IOT), Secondary, Bitmap, Function-Based, Covering',a:`<ul><li><b>Clustered:</b> data rows khud key order mein store (Oracle mein Index-Organised Table / IOT — max 1 per table).</li><li><b>Bitmap Index (Oracle):</b> low-cardinality columns (gender, status) ke liye data warehouses mein best; heavy concurrent writes pe lock contention deta hai.</li><li><b>Function-based:</b> <code>CREATE INDEX ON emp(UPPER(name))</code>. <b>Composite (a, b):</b> leftmost prefix rule (sirf b pe generally use nahi hota). <b>Covering index:</b> query ke saare columns index mein mil jayein toh table read ki zaroorat hi nahi!</li></ul>`},
{q:'15. Optimizer Index Kab Skip Karta Hai?',a:`<ul><li>Column pe function lagana: <code>WHERE YEAR(hire_date) = 2024</code> (range likho!).</li><li>Leading wildcard: <code>LIKE '%son'</code>.</li><li>Implicit type conversion (VARCHAR col ko number se compare karna).</li><li>Low selectivity (~20%+ rows match karein toh full table scan faster hai).</li><li>Composite index bina leftmost column ke, ya Oracle B-tree mein <code>IS NULL</code> (pure NULL keys B-tree mein store nahi hotin!). Check plan via <code>EXPLAIN PLAN FOR ...</code>.</li></ul>`},
{q:'16. Query Processing & Join Algorithms (Nested Loop, Hash Join, Sort-Merge)',a:`<p>Parse (Shared Pool plan reuse via <b>Bind Variables</b> — SQL injection bhi rokta hai!) → Cost-Based Optimizer → Execute. <b>Nested Loops:</b> small outer + indexed inner. <b>Hash Join:</b> bade unsorted equi-joins ke liye best. <b>Sort-Merge:</b> already sorted inputs ya non-equi joins ke liye.</p>`},
{q:'17. Views, Materialized Views, Stored Procedures, Triggers, Cursors',a:`<p>View stored query hai (no data). Materialized view result store karta hai (refresh on commit/demand). Triggers row/statement pe BEFORE/AFTER chalte hain. Cursors row-by-row processing karte hain — bulk/set-based SQL prefer karo.</p>`},
{q:'18. Oracle Database Architecture (Interview Bonus!)',a:`<ul><li><b>Instance = SGA + Background Processes</b>. Database = Disk files.</li><li><b>SGA (Shared):</b> Buffer Cache (data blocks), Shared Pool (parsed SQL plans), Redo Log Buffer. Har session ka private <b>PGA</b> (sorting/hashing).</li><li><b>Processes:</b> <b>DBWn</b> (dirty blocks → datafiles), <b>LGWR</b> (redo buffer → redo logs on commit), <b>CKPT</b>, <b>SMON</b> (recovery), <b>PMON</b> (cleanup), <b>ARCn</b>.</li><li>Hierarchy: Tablespace → Segment → Extent → Block.</li></ul>`},
{q:'19. SQL vs NoSQL; CAP Theorem; Partitioning vs Sharding',a:`<p>SQL: fixed schema, joins, ACID. NoSQL: Document (MongoDB), Key-Value (Redis), Wide-Column (Cassandra), Vector (Qdrant). <b>CAP Theorem:</b> Partition (P) hone par Consistency (CP: HBase, MongoDB majority) aur Availability (AP: Cassandra, DynamoDB) mein ek chunna padta hai. <b>Partitioning:</b> ek DB ke andar table split. <b>Sharding:</b> multiple servers across data split.</p>`},
{q:'20. DDL, DML, DCL, TCL; DELETE vs TRUNCATE vs DROP',a:`<p>DDL (CREATE/ALTER/DROP/TRUNCATE — Oracle mein <b>auto-commit!</b>). DML (SELECT/INSERT/UPDATE/DELETE/MERGE). DCL (GRANT/REVOKE). TCL (COMMIT/ROLLBACK/SAVEPOINT). <b>DELETE:</b> row-by-row DML, WHERE chalta hai, undo/redo banta hai, rollback possible. <b>TRUNCATE:</b> DDL space deallocate karta hai, fast, Oracle mein rollback nahi hota. <b>DROP:</b> poora table hata deta hai.</p>`}
];

window.TH.cn = [
{q:'1. OSI (7 Layers) vs TCP/IP (4 Layers)',a:`<p>7-App (HTTP/DNS/SMTP), 6-Pres (TLS), 5-Session (RPC), 4-Transport (TCP/UDP — Segment), 3-Network (IP/ICMP — Packet — Router), 2-Data Link (Ethernet/ARP — Frame — Switch), 1-Physical (Bits — Hub). TCP/IP top 3 ko Application aur bottom 2 ko Link mein merge karta hai.</p>`},
{q:'2. Browser mein URL Type karke Enter Dabane pe Kya Hota Hai?',a:`<ol><li>Browser cache / HSTS check.</li><li><b>DNS lookup:</b> browser → OS → hosts → recursive resolver → root (.) → TLD (.com) → authoritative server → IP.</li><li><b>ARP</b> se default gateway ka MAC + Router NAT.</li><li><b>TCP 3-way handshake</b> (port 443) + <b>TLS handshake</b> (cert verify + symmetric session key).</li><li><b>HTTP GET</b> → Load balancer / CDN / App server → DB query → HTML response → DOM + CSSOM + JS paint!</li></ol>`},
{q:'3. TCP 3-Way Handshake, 4-Way Teardown & TIME_WAIT',a:`<p>Setup: <b>SYN → SYN-ACK → ACK</b> (3 steps taaki dono side ke sequence numbers sync hon aur purane duplicate SYNs reject hon). Teardown: FIN→ACK, FIN→ACK (half-close). <b>TIME_WAIT (2×MSL):</b> pehle close karne wala wait karta hai taaki late packets mar jayein aur lost last ACK resend ho sake.</p>`},
{q:'4. TCP Reliability: Flow Control vs Congestion Control',a:`<p>Sequence numbers, cumulative ACKs, 3 duplicate ACKs pe Fast Retransmit, Checksums. <b>Flow control (rwnd):</b> slow receiver ko overflow se bachata hai. <b>Congestion control (cwnd):</b> network ko bachata hai — Slow Start (exponential), Congestion Avoidance (linear), loss pe halving (AIMD). Sender sends <code>min(rwnd, cwnd)</code>.</p>`},
{q:'5. TCP vs UDP & QUIC (HTTP/3)',a:`<p>TCP: reliable, ordered byte-stream, 20B header (Web, DB, Email). UDP: connectionless, fast, message-oriented, 8B header (DNS, Video calls, Gaming, DHCP). DNS UDP use karta hai kyunki chhoti 1-packet query hai (512B+ / zone transfers pe TCP). QUIC UDP pe chalta hai built-in TLS 1.3 aur zero TCP head-of-line blocking ke saath.</p>`},
{q:'6. IP Addressing, Private Ranges & Subnetting Example',a:`<p>Private: <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>. Loopback: <code>127.0.0.1</code>. Example: <code>192.168.1.0/24</code> ko 4 equal subnets mein baanto -> 2 bits borrow -> <b>/26</b> (mask <code>255.255.255.192</code>) -> har subnet mein 2⁶ = 64 IPs − 2 (network &amp; broadcast) = <b>62 usable hosts</b> (.0–.63, .64–.127, .128–.191, .192–.255).</p>`},
{q:'7. ARP, DHCP, NAT aur ICMP',a:`<p><b>ARP:</b> IP → MAC local LAN pe. <b>DHCP (DORA):</b> Discover, Offer, Request, Ack (UDP 67/68). <b>NAT/PAT:</b> multiple private IPs ko ek public IP + ports pe map karta hai. <b>ICMP:</b> <code>ping</code> (echo) aur <code>traceroute</code> (TTL=1,2,3… Time Exceeded).</p>`},
{q:'8. DNS in Depth (Records & Queries)',a:`<p>Recursive (resolver poora kaam kare) vs Iterative (referral mile). Records: <b>A</b> (IPv4), <b>AAAA</b> (IPv6), <b>CNAME</b> (alias), <b>MX</b> (mail), <b>NS</b>, <b>TXT</b>, <b>PTR</b> (reverse). TTL caching control karta hai.</p>`},
{q:'9. HTTP Methods, Status Codes, Versions & Caching',a:`<p>Methods: GET (safe, idempotent), POST (not idempotent), PUT (replace, idempotent), PATCH (partial), DELETE (idempotent), OPTIONS (CORS preflight). Status: 200 OK, 201 Created, 204 No Content, 301/302 Redirect, 304 Not Modified, 400 Bad Req, 401 Unauthenticated, 403 Forbidden, 404, 409 Conflict, 429 Rate Limit, 500/502/503/504. HTTP/2: multiplexing over 1 TCP.</p>`},
{q:'10. HTTPS & TLS Handshake',a:`<p>ClientHello → ServerHello + Certificate (CA verified) → (EC)Diffie-Hellman key exchange (asymmetric sirf auth + key exchange ke liye!) → Symmetric session key (AES/ChaCha20) se bulk encryption. TLS 1.3 sirf 1-RTT leta hai.</p>`},
{q:'11. REST vs SOAP vs GraphQL; Idempotency & CORS',a:`<p>REST (stateless JSON URLs), SOAP (strict XML/WSDL enterprise), GraphQL (exact fields fetch — no over-fetching). POST payments mein <b>Idempotency Key</b> bhejte hain taaki retries double charge na karein. CORS browser protection hai; cross-origin non-simple requests pehle OPTIONS preflight bhejti hain.</p>`},
{q:'12. Routing: Distance Vector (RIP) vs Link State (OSPF) vs BGP',a:`<p>RIP (Bellman-Ford, max 15 hops, slow convergence / count-to-infinity). OSPF (poora network graph flood karke Dijkstra chalata hai — fast convergence). BGP autonomous systems ke beech policy-driven path-vector protocol hai.</p>`},
{q:'13. Hub vs Switch vs Router vs VLAN',a:`<p>Hub (L1, 1 collision domain), Switch (L2 MAC learning, per-port collision domain, 1 broadcast domain), Router (L3 IP, per-interface broadcast domain). VLAN ek physical switch ko multiple logical broadcast domains mein todta hai.</p>`},
{q:'14. Error Detection & Correction',a:`<p>Parity (1-bit detect), Checksum (TCP/UDP/IP — weak), CRC (Ethernet — burst errors ke liye strong), Hamming Code (1-bit error correction at 2^k positions).</p>`},
{q:'15. TCP Server Socket Lifecycle & 5-Tuple',a:`<p>Server: <code>socket() → bind() → listen() → accept() → recv/send → close()</code>. Scale karne ke liye thread-pool ya <code>epoll/kqueue</code> event loop (nginx/Node). Connection unique ID = 5-tuple (proto, srcIP, srcPort, dstIP, dstPort).</p>`},
{q:'16. Proxies, Reverse Proxies, L4/L7 Load Balancers & CDN',a:`<p>Forward proxy client ke liye; Reverse proxy server ke liye (TLS termination, routing, caching — nginx). L4 LB (IP/Port), L7 LB (HTTP path/headers/cookies). CDN edge caching karta hai.</p>`},
{q:'17. WebSockets vs Polling vs SSE',a:`<p>Short/Long polling (HTTP repeated), SSE (server→client 1-way stream), WebSocket (HTTP Upgrade ke baad full-duplex persistent channel).</p>`},
{q:'18. Bandwidth, Latency, Throughput, RTT & BDP',a:`<p>Transmission delay = size/bandwidth; Propagation = dist/speed. Bandwidth-Delay Product = Bandwidth × RTT (kitna data pipe mein in-flight reh sakta hai).</p>`},
{q:'19. Web Attacks & Defences (SQLi, XSS, CSRF, DDoS)',a:`<p><b>SQL Injection:</b> bind variables / parameterised queries use karo! <b>XSS:</b> output escape + CSP + HttpOnly cookies. <b>CSRF:</b> CSRF tokens + SameSite cookies. <b>SYN flood:</b> SYN cookies.</p>`}
];

window.TH.dj = [
{q:'1. Django mein Request Flow Kaise Hota Hai?',a:`<p>WSGI/ASGI server (gunicorn/uvicorn) → <b>Middleware</b> top-to-bottom (Security, Session, CSRF, Auth sets <code>request.user</code>) → <b>URL resolver</b> (urls.py) → View (ORM/Serializer) → Response reverse order mein middleware se wapas bahar.</p>`},
{q:'2. N+1 Query Problem: select_related vs prefetch_related',a:`<p>100 books pe <code>book.author.name</code> loop karne se 1 + 100 queries chalti hain! <code>select_related('author')</code> SQL <b>JOIN</b> karta hai (ForeignKey / OneToOne). <code>prefetch_related('tags')</code> 2nd query <code>WHERE id IN (...)</code> chala ke Python mein join karta hai (ManyToMany / reverse FK).</p>`},
{q:'3. QuerySets Lazy hote hain; F() aur Q() objects; annotate vs aggregate',a:`<p>QuerySets tabhi DB hit karte hain jab iterate/len/list/bool karo. <code>F('stock') - 1</code> DB ke andar atomic update karta hai (race condition free!). <code>Q()</code> OR/NOT builds ke liye. <code>aggregate()</code> poori query ka 1 dict deta hai; <code>annotate()</code> har row pe calculated column jodta hai (GROUP BY).</p>`},
{q:'4. Transactions in Django & select_for_update()',a:`<p><code>with transaction.atomic():</code> block exception pe rollback karta hai. <code>select_for_update()</code> selected rows ko lock karta hai taaki concurrent balance updates race na karein.</p>`},
{q:'5. DRF: ModelSerializer & Validation Order',a:`<p>Order: field types/validators → <code>validate_&lt;field&gt;()</code> → <code>validate(attrs)</code> (cross-field). Hamesha <code>is_valid(raise_exception=True)</code> call karo <code>save()</code> se pehle.</p>`},
{q:'6. APIView vs GenericAPIView vs ModelViewSet',a:`<p>APIView: full manual control (get/post). Generic+mixins: ListCreateAPIView etc. ModelViewSet + Router: CRUD automatic + <code>@action</code> custom routes.</p>`},
{q:'7. Auth & Permissions: Session vs Token vs JWT',a:`<p>Session (cookie + CSRF needed), Token (DB opaque token), JWT (stateless signed token — revoke mushkil isliye short access + refresh token).</p>`},
{q:'8. Middleware, Signals & Redis Caching',a:`<p>Middleware har request wrap karta hai. Signals (<code>post_save</code>) side-effects decouple karte hain. Redis cache writes pe invalidate karna mat bhoolna.</p>`},
{q:'9. Migrations & Zero-Downtime NOT NULL',a:`<p><code>makemigrations</code> schema diff file banata hai; <code>migrate</code> apply karke <code>django_migrations</code> mein record karta hai. Badi table pe pehle nullable add karo, backfill karo, phir NOT NULL lagao.</p>`},
{q:'10. Slow Endpoint Speed Up Kaise Karoge?',a:`<p>1) Measure query count -> 2) Fix N+1 -> 3) Add DB indexes -> 4) Paginate -> 5) <code>only()/values()</code> -> 6) Redis cache -> 7) Celery background tasks + <code>bulk_create</code>.</p>`}
];

window.TH.java = [
{q:'1. JVM Architecture; JDK vs JRE vs JVM',a:`<p><code>javac</code> → bytecode (.class) → JVM (ClassLoader + Heap/Stack/Metaspace + Execution Engine with JIT compiler). JRE = JVM + libs. JDK = JRE + dev tools.</p>`},
{q:'2. Garbage Collection (GC)',a:`<p>GC roots (stack refs, static fields) se unreachables collect hote hain. Generational heap: Young (Eden + Survivors, minor GC) aur Old (major GC). Collectors: G1 (default), ZGC. Leaks abhi bhi possible hain via static collections ya unclosed listeners!</p>`},
{q:'3. equals() aur hashCode() Contract',a:`<p>Agar <code>a.equals(b)</code> true hai toh <code>a.hashCode() == b.hashCode()</code> pakka hona chahiye! Sirf ek override karoge toh HashMap/HashSet mein lookups fail honge.</p>`},
{q:'4. HashMap Internal Working (Java 8+)',a:`<p>Bucket index = <code>hash(k) &amp; (n - 1)</code>. Load factor = 0.75 (exceed pe 2× rehash). Java 8 mein bucket list size &gt; 8 (and table ≥ 64) hone par <b>Red-Black Tree</b> ban jata hai -> O(log n) worst case! Concurrent access ke liye <code>ConcurrentHashMap</code>.</p>`},
{q:'5. String vs StringBuilder vs StringBuffer; String Immutable kyun hai?',a:`<p>String immutable hai: 1) String Pool sharing, 2) Security (paths/URLs/credentials), 3) Thread safety, 4) Cached hashCode for HashMap keys! Loop concat mein <code>StringBuilder</code> use karo.</p>`},
{q:'6. Checked vs Unchecked Exceptions; final vs finally vs finalize',a:`<p>Checked (IOException, SQLException — must catch/throws) vs Unchecked (RuntimeException: NPE, IndexOutOfBounds). <code>final</code> (constant/no override/no inherit), <code>finally</code> (always runs), <code>finalize()</code> (deprecated GC hook).</p>`},
{q:'7. Kya Java Pass-by-Value hai ya Pass-by-Reference?',a:`<p><b>Hamesha Pass-by-Value!</b> Objects ke case mein reference ki copy pass hoti hai — fields change ho sakti hain, par caller ka variable reassign (<code>p = new Point()</code>) nahi ho sakta.</p>`},
{q:'8. Multithreading: Runnable, synchronized, volatile, ExecutorService',a:`<p><code>Runnable</code> implement karna <code>Thread</code> extend karne se better hai. <code>synchronized</code> = mutual exclusion + visibility. <code>volatile</code> = sirf visibility (<code>count++</code> atomic nahi banata — <code>AtomicInteger</code> use karo!).</p>`},
{q:'9. ArrayList vs LinkedList; Fail-Fast Iterators',a:`<p>ArrayList cache-friendly aur almost hamesha better hai. For-each loop mein collection modify karne par <code>ConcurrentModificationException</code> aata hai (modCount mismatch) -> <code>iterator.remove()</code> ya <code>removeIf()</code> use karo.</p>`},
{q:'10. static keyword aur main() static kyun hota hai?',a:`<p>Static class se belong karta hai, bina object ke call hota hai. <code>main</code> static hota hai taaki JVM bina class instantiate kiye entry point chala sake.</p>`}
];

window.TH.proj = [
{q:'1. ScholarDive ka Architecture 2 Minute mein Draw & Explain Karo',a:`<p>Client → Backend API layer → Services → <b>MongoDB</b> (documents/metadata) + <b>Qdrant</b> (vector embeddings) → LLM/Model calls. Har hop pe latency aur error handling batao; paper pe 2 minute mein box diagram draw karne ki practice karo.</p>`},
{q:'2. Qdrant kyun choose kiya? Oracle 23ai AI Vector Search / pgvector / FAISS se compare karo',a:`<p>Metadata payload filtering + HNSW approximate nearest-neighbour index + standalone vector service operational ease. <b>Oracle bonus point:</b> "Oracle Database 23ai mein bhi ab native AI Vector Search aur HNSW indexes aa gaye hain — agar single ACID store mein relational + vector rakhna ho toh Oracle 23ai awesome choice hogi!"</p>`},
{q:'3. Documents Chunk & Embed kaise karte ho? Embedding model change ho toh?',a:`<p>Chunk size + overlap strategy, batch embedding, aur vector dimension. Model change hone par purane vectors incompatible ho jaate hain -> collection version karke re-embed pipeline chalani padti hai.</p>`},
{q:'4. 100× Traffic / Users aane par sabse pehle kya tootega?',a:`<p>LLM/embedding rate limits &amp; latency, phir vector index RAM. Fixes: Redis semantic/query caching, async worker queues, request batching, timeouts &amp; horizontal replicas.</p>`},
{q:'5. MongoDB aur Qdrant ke beech Consistency kaise maintain karte ho?',a:`<p>Primary store (MongoDB) mein pehle write karo, phir async worker se idempotent upsert (keyed by document_id) with retries + periodic reconciliation job chalao.</p>`},
{q:'6. Model Context Protocol (MCP) kya hai aur Unreal MCP Server kya expose karta hai?',a:`<p>MCP ek open standard (JSON-RPC over stdio/HTTP) hai jo AI clients ko external tools &amp; data se connect karta hai. Apne Unreal MCP ke exact exposed tools, input validation schema, aur error responses crisp explain karo.</p>`},
{q:'7. Dono Projects mein Sabse Hard Bug kya tha aur kya Design Change karoge?',a:`<p>Har project ka 1 concrete bug yaad rakho (Symptom → Debug steps → Root cause → Permanent fix) aur 1 honest trade-off regret — interviewers aise candidates pe trust karte hain jo trade-offs maante hain.</p>`},
{q:'8. Testing aur Latency/Quality Measurement kaise kiya?',a:`<p>Jo actual tools (pytest, Postman, load/eval scripts) aur numbers measure kiye wahi bolo — agar kuch test nahi kiya toh honestly bolo ki "abhi unit tests hain, production mein load test aur retrieval precision@k aise measure karunga."</p>`}
];

window.DRF = `# models.py
from django.db import models

class Author(models.Model):
    name = models.CharField(max_length=100)

class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name="books")
    published = models.DateField()
    class Meta:
        indexes = [models.Index(fields=["published"])]

# serializers.py
from rest_framework import serializers

class BookSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)
    class Meta:
        model = Book
        fields = ["id", "title", "author", "author_name", "published"]
    def validate_title(self, value):
        if len(value.strip()) < 2:
            raise serializers.ValidationError("Title too short")
        return value

# views.py
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    def get_queryset(self):
        qs = Book.objects.select_related("author") # JOIN: N+1 se bachao
        author = self.request.query_params.get("author")
        return qs.filter(author_id=author) if author else qs
    @action(detail=False, methods=["get"])
    def recent(self, request):
        books = self.get_queryset().order_by("-published")[:5]
        return Response(self.get_serializer(books, many=True).data)`;
