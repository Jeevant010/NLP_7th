window.TH = window.TH || {};
window.TH.oop = [
{pdf:1,q:'1. OOP ke 4 Pillars (Real Examples ke Saath) — Encapsulation vs Abstraction',a:`<ul>
<li><b>Encapsulation (Data hiding):</b> Data aur usko modify karne wale methods ko ek class mein bandh ke data ko <code>private</code> rakhna. Example: <code>BankAccount</code> mein <code>balance</code> private hai; sirf <code>deposit()</code> / <code>withdraw()</code> validate karke badal sakte hain — bahar se koi <code>balance = -500</code> nahi kar sakta.</li>
<li><b>Abstraction (Complexity hiding):</b> User ko sirf <i>kya</i> karta hai dikhana, <i>kaise</i> karta hai chhipana. Example: <code>car.start()</code> call karte ho bina fuel injection jaane; C++ mein abstract classes/interfaces se implement hota hai.</li>
<li><b>Inheritance (IS-A):</b> Existing class ke properties aur behaviour reuse/extend karna (<code>SavingsAccount</code> IS-A <code>BankAccount</code>).</li>
<li><b>Polymorphism (Many forms):</b> Ek interface, alag behaviours — Compile-time (overloading, templates) aur Runtime / Dynamic (virtual functions).</li></ul>
<p><b>Interviewer ka favourite trap — Encapsulation vs Abstraction:</b> Encapsulation implementation level pe <i>data protect</i> karne ke baare mein hai (private/public). Abstraction design level pe <i>complexity hide</i> karke clean interface dene ke baare mein hai. Encapsulation abstraction achieve karne ka ek tool hai.</p>`},

{pdf:1,q:'2. Dynamic Polymorphism, Virtual Functions, vtable aur vptr (PDF Round 2 Deep-Dive!)',a:`<ul>
<li><b>Dynamic (Runtime) Polymorphism:</b> Jab base class pointer/reference (<code>Shape* s = new Circle()</code>) se virtual function call karte hain, toh compile time pe nahi balki <b>runtime pe actual object ke type</b> ke hisaab se function choose hota hai (late binding).</li>
<li><b>vtable (Virtual Table):</b> Har class jisme kam se kam ek virtual function ho, uske liye compiler ek static table of function pointers banata hai (1 table per class, compile time pe).</li>
<li><b>vptr (Virtual Pointer):</b> Har object ke andar ek hidden pointer (8 bytes on 64-bit) hota hai jo constructor dwara apni class ke vtable pe set kiya jata hai. (Isiliye constructor mein virtual call derived class pe dispatch nahi hoti — tab derived bana hi nahi hota!)</li>
<li><b>Call step:</b> <code>s->area()</code> compiles to: <code>s->vptr[slot_of_area](s)</code> — 1 extra pointer indirection, aur virtual functions ko generally inline nahi kiya ja sakta.</li>
<li><b>Virtual Destructor kyun zaroori hai?</b> Agar <code>delete basePtr</code> kiya jahan object derived hai aur base destructor virtual nahi hai, toh sirf Base destructor chalega aur Derived ke resources leak honge (UB)!</li>
<li><b>Multiple Inheritance mein:</b> Derived object mein utne vptrs ho sakte hain jitni virtual base classes hain.</li></ul>`,code:`#include <iostream>
using namespace std;
struct Shape {
    virtual double area() const = 0;   // pure virtual -> abstract class
    virtual ~Shape() = default;        // virtual destructor MUST!
};
struct Circle : Shape {
    double r; Circle(double r) : r(r) {}
    double area() const override { return 3.14159 * r * r; }
};
struct Square : Shape {
    double s; Square(double s) : s(s) {}
    double area() const override { return s * s; }
};
int main() {
    Shape* shapes[] = { new Circle(1), new Square(2) };
    for (Shape* sh : shapes) cout << sh->area() << " "; // 3.14159 4
    cout << "| sizeof(Square)=" << sizeof(Square) << endl; // 16 = vptr(8) + double(8)
    for (Shape* sh : shapes) delete sh;
    return 0;
}`},

{q:'3. Overloading vs Overriding vs Hiding; override aur final keywords',a:`<ul>
<li><b>Overloading (Compile-time):</b> Same scope mein same naam, alag parameter list. Sirf return type alag hone pe overload nahi hota.</li>
<li><b>Overriding (Runtime):</b> Derived class base ke <code>virtual</code> function ko exact same signature (ya covariant return type) se redefine karti hai.</li>
<li><b>Hiding:</b> Agar derived class mein base ke non-virtual function (ya alag parameters wale function) ka same naam rakho, toh base ke saare overloads hide ho jaate hain! Wapas lane ke liye <code>using Base::f;</code> likho.</li>
<li><code>override</code> compiler se check karwata hai ki sach mein base ka virtual function override ho raha hai (typos pakadta hai). <code>final</code> aage overriding ya class inheritance rokta hai.</li></ul>`},

{q:'4. Abstract Class vs Interface (C++ aur Java dono mein)',a:`<ul>
<li><b>C++:</b> Koi <code>interface</code> keyword nahi. Kam se kam ek pure virtual function (<code>= 0</code>) wali class abstract hoti hai (object nahi ban sakta). Sirf pure virtual functions aur zero data members wali class interface jaisi kaam karti hai.</li>
<li><b>Java:</b> Abstract class mein constructors, fields aur concrete methods ho sakte hain; ek class sirf 1 abstract class extend kar sakti hai. Interface mein instance state nahi hoti (sirf constants + abstract/default/static methods); ek class multiple interfaces implement kar sakti hai.</li>
<li><b>Pure virtual function ki body ho sakti hai kya?</b> Haan! Aur <b>pure virtual destructor ko body dena compulsory</b> hota hai kyunki derived destructor automatically base destructor call karta hai.</li></ul>`},

{q:'5. Constructors ke Types, Initialiser List, aur Copy Constructor const& kyun leta hai?',a:`<ul>
<li>Types: Default, Parameterised, Copy (<code>T(const T&amp;)</code>), Move (<code>T(T&amp;&amp;)</code>), Delegating, Converting.</li>
<li><b>Initialiser list (<code>: x(x), y(y)</code>):</b> <code>const</code> members, reference members, aur bina default constructor wali base classes ke liye zaroori. Saath hi default-construct + assign ki extra cost bachati hai. <b>Note:</b> members class mein declare kiye gaye order mein initialize hote hain, list ke order mein nahi!</li>
<li><b>Copy constructor <code>const T&amp;</code> kyun leta hai?</b> Agar pass-by-value <code>T(T o)</code> hota toh argument copy karne ke liye phir copy constructor call hota -> infinite recursion! Aur <code>const</code> taaki temporaries/const objects copy ho sakein.</li>
<li>Constructor private ho sakta hai (Singleton, Factory), par <b>virtual nahi</b> ho sakta (kyunki vptr object banne ke dauran set hota hai).</li></ul>`},

{q:'6. Shallow vs Deep Copy; Rule of 3, 5 aur 0',a:`<p>Default copy member-wise (shallow) hoti hai. Agar class mein raw pointer <code>char* data</code> ho, toh dono objects ek hi heap memory share karenge -> destructor chalne par <b>double free</b> crash!</p><ul>
<li><b>Rule of 3:</b> Agar custom Destructor, Copy Constructor, ya Copy Assignment mein se ek likhna pade, toh teeno likho.</li>
<li><b>Rule of 5:</b> Move constructor aur Move assignment bhi add karo.</li>
<li><b>Rule of 0 (Best practice):</b> <code>string</code>, <code>vector</code>, <code>unique_ptr</code> use karo taaki compiler-generated defaults hi deep/safe hon.</li></ul>`,code:`#include <iostream>
#include <cstring>
using namespace std;
class Str {
    char* data;
public:
    Str(const char* s) { data = new char[strlen(s) + 1]; strcpy(data, s); }
    Str(const Str& o) { data = new char[strlen(o.data) + 1]; strcpy(data, o.data); } // deep copy
    Str& operator=(Str o) { swap(data, o.data); return *this; } // copy-and-swap
    ~Str() { delete[] data; }
    void set0(char c) { data[0] = c; }
    const char* c_str() const { return data; }
};
int main() {
    Str a("hello"); Str b = a; b.set0('j');
    cout << a.c_str() << " " << b.c_str() << endl; // hello jello
    return 0;
}`},

{q:'7. Diamond Problem aur Virtual Inheritance',a:`<p>Agar B aur C dono A se inherit karein, aur D dono B aur C se inherit kare, toh D ke paas <b>A ki do copies</b> ban jayengi -> <code>d.a</code> ambiguous compile error! Fix: <code>class B : virtual public A</code> aur <code>class C : virtual public A</code>. Ab D ek single shared A rakhta hai aur sabse most-derived class D hi A ka constructor call karti hai. Java mein multiple class inheritance hi nahi hoti isliye diamond problem nahi aati.</p>`,code:`#include <iostream>
using namespace std;
struct A { int a = 1; A() { cout << "A "; } };
struct B : virtual A { B() { cout << "B "; } };
struct C : virtual A { C() { cout << "C "; } };
struct D : B, C { D() { cout << "D "; } };
int main() { D d; cout << d.a << endl; return 0; } // A B C D 1`},

{q:'8. static, this pointer, const, mutable (aur Friend basics)',a:`<ul>
<li><b>static data member:</b> poori class ke liye ek shared copy; class ke bahar define hota hai (ya C++17 <code>inline static</code>).</li>
<li><b>static member function:</b> iske paas <code>this</code> pointer nahi hota, isliye sirf static members hi access kar sakta hai.</li>
<li><b>const member function:</b> object state modify na karne ka promise (<code>this</code> becomes <code>const T*</code>). Sirf <code>mutable</code> members (jaise cache, mutex) badle ja sakte hain.</li>
<li><b>friend:</b> (Full deep dive in Q21 below!) Private/protected access deta hai non-member/other class ko — e.g. <code>operator&lt;&lt;</code>.</li></ul>`},

{q:'9. Operator Overloading (with Example)',a:`<p>Natural semantics ke liye overload karo (e.g., Vector <code>+</code>, <code>==</code>, <code>&lt;&lt;</code>). <code>operator&lt;&lt;</code> hamesha non-member (usually friend) hota hai kyunki left operand <code>ostream</code> hai. <b>Ye 5 operators kabhi overload nahi ho sakte:</b> <code>::</code>, <code>.</code>, <code>.*</code>, <code>?:</code>, <code>sizeof</code>.</p>`,code:`#include <iostream>
using namespace std;
struct Vec {
    int x, y;
    Vec operator+(const Vec& o) const { return {x + o.x, y + o.y}; }
    friend ostream& operator<<(ostream& os, const Vec& v) { return os << "(" << v.x << "," << v.y << ")"; }
};
int main() { Vec a{1,2}, b{3,4}; cout << a + b << endl; return 0; } // (4,6)`},

{q:'10. Smart Pointers & RAII',a:`<ul>
<li><b>RAII:</b> Resource (memory, file, lock) ko object lifetime se baandh do — destructor guarantee karta hai ki exception aane par bhi resource free hoga.</li>
<li><b>unique_ptr:</b> Sole ownership, copy nahi ho sakta, sirf <code>std::move</code>, zero overhead. Default choice!</li>
<li><b>shared_ptr:</b> Reference count maintain karta hai (control block, atomic inc/dec). <code>make_shared</code> ek allocation mein control block + object dono bana deta hai.</li>
<li><b>weak_ptr:</b> Non-owning observer — parent↔child ke beech <code>shared_ptr</code> reference cycle (memory leak!) todne ke kaam aata hai.</li></ul>`,code:`#include <iostream>
#include <memory>
using namespace std;
struct Node { ~Node() { cout << "freed "; } };
int main() {
    unique_ptr<Node> u = make_unique<Node>();
    unique_ptr<Node> u2 = move(u);
    shared_ptr<Node> s1 = make_shared<Node>();
    { shared_ptr<Node> s2 = s1; cout << s1.use_count() << " "; }
    cout << s1.use_count() << " ";
    return 0;
} // 2 1 freed freed`},

{q:'11. new/delete vs malloc/free; Stack vs Heap; Memory Leaks & Dangling Pointers',a:`<ul>
<li><b>new:</b> memory allocate + constructor call karta hai, type-safe hai, fail hone pe <code>bad_alloc</code> throw karta hai. <b>malloc:</b> sirf raw bytes deta hai, fail hone pe NULL. Kabhi mix mat karo; <code>new[]</code> ke saath <code>delete[]</code> lagao.</li>
<li><b>Stack:</b> fast, automatic scope-based cleanup, limited (~1–8 MB). <b>Heap:</b> large, dynamic, manual/smart-ptr managed, fragmentation possible.</li>
<li><b>Memory leak:</b> heap memory jiska pointer kho gaya aur free nahi hui. <b>Dangling pointer:</b> freed ya out-of-scope memory ko point karta pointer. <b>Wild pointer:</b> uninitialised pointer.</li></ul>`},

{q:'12. References vs Pointers',a:`<p>Reference alias hai — banate waqt initialize karna zaroori, null nahi ho sakta, re-seat nahi ho sakta. Pointer null aur re-assign ho sakta hai aur pointer arithmetic support karta hai. Large objects function mein <code>const T&amp;</code> se pass karo taaki copy na bane.</p>`},

{q:'13. Templates & STL Container Complexities',a:`<p>Templates compile-time generic code generation karte hain.</p>
<div class="scroll"><table><thead><tr><th>Container</th><th>Internal DS</th><th>Lookup</th><th>Insert / Erase</th></tr></thead><tbody>
<tr><td>vector</td><td>dynamic array</td><td>O(1) index</td><td>O(1) amortised end, O(n) middle</td></tr>
<tr><td>deque</td><td>chunked array blocks</td><td>O(1) index</td><td>O(1) dono ends pe</td></tr>
<tr><td>list</td><td>doubly linked list</td><td>O(n)</td><td>O(1) iterator pe</td></tr>
<tr><td>set / map</td><td>Red-Black Tree</td><td>O(log n)</td><td>O(log n), sorted</td></tr>
<tr><td>unordered_set / map</td><td>Hash Table</td><td>O(1) avg, O(n) worst</td><td>O(1) avg</td></tr>
<tr><td>priority_queue</td><td>Binary Heap (over vector)</td><td>O(1) top</td><td>O(log n) push/pop</td></tr></tbody></table></div>
<p><code>vector::push_back</code> amortised O(1) kyun hai? Kyunki size double hota hai — n insertions pe total copies &lt; 2n rehti hain.</p>`},

{q:'14. C++ Exceptions aur Destructor kyun throw nahi karna chahiye?',a:`<p><code>try/throw/catch</code> — hamesha <code>catch (const Exception&amp; e)</code> se pakdo (slicing bachane ke liye). Stack unwinding ke waqt destructors chalte hain: agar pehle se ek exception active ho aur destructor bhi throw kar de, toh <code>std::terminate()</code> program crash kar dega! Isliye destructors default <code>noexcept</code> hote hain.</p>`},

{q:'15. SOLID Principles (1-line Violation + Fix)',a:`<ul>
<li><b>S (Single Responsibility):</b> Report class email bhi bhej rahi hai -> Report + ReportMailer alag karo.</li>
<li><b>O (Open/Closed):</b> <code>if (CIRCLE)... else if (SQUARE)</code> -> virtual <code>area()</code> se extend karo bina purana code chhede.</li>
<li><b>L (Liskov Substitution):</b> Square inheriting Rectangle breaks <code>setWidth</code> expectation -> inheritance mat lagao.</li>
<li><b>I (Interface Segregation):</b> Fat Printer interface forcing basic printers to implement <code>fax()</code> -> Printable, Faxable split karo.</li>
<li><b>D (Dependency Inversion):</b> OrderService directly MySQLRepo create kare -> Repo interface inject karo (easy mocking/testing!).</li></ul>`},

{q:'16. Design Patterns: Singleton (Thread-safe), Factory, Observer, Strategy',a:`<ul>
<li><b>Singleton:</b> Ek hi instance (Logger, Config). C++11 "Meyers Singleton" function-local <code>static</code> thread-safe hota hai.</li>
<li><b>Factory:</b> Caller sirf interface jaanta hai, factory function decide karta hai kaun sa concrete object return karna hai.</li>
<li><b>Observer:</b> Subscribers register karte hain aur state change pe notify hote hain (event bus / pub-sub).</li>
<li><b>Strategy:</b> Runtime pe algorithm/pricing strategy swap karna behind common interface.</li></ul>`,code:`#include <iostream>
#include <memory>
using namespace std;
class Logger {
    Logger() {}
public:
    Logger(const Logger&) = delete;
    Logger& operator=(const Logger&) = delete;
    static Logger& get() { static Logger inst; return inst; } // thread-safe C++11
    void log(const string& m) { cout << "[log] " << m << endl; }
};
struct Vehicle { virtual string name() const = 0; virtual ~Vehicle() = default; };
struct Car : Vehicle { string name() const override { return "Car"; } };
struct Bike : Vehicle { string name() const override { return "Bike"; } };
unique_ptr<Vehicle> makeVehicle(const string& t) { return t=="car" ? unique_ptr<Vehicle>(make_unique<Car>()) : make_unique<Bike>(); }
int main() { Logger::get().log("ok"); cout << makeVehicle("car")->name() << endl; return 0; }`},

{q:'17. Low-Level Design (LLD): Parking Lot in 5 Steps',a:`<ol>
<li><b>Clarify:</b> Kitne floors, spot sizes (S/M/L), entry gates, hourly pricing?</li>
<li><b>Classes:</b> ParkingLot, Spot, Vehicle, Ticket, PricingStrategy.</li>
<li><b>Relationships:</b> Composition (ParkingLot owns Spots), Strategy for pricing.</li>
<li><b>Methods:</b> <code>park(vehicle, time)</code> -> smallest fitting free spot + Ticket; <code>unpark(plate, time)</code> -> free spot + fee.</li>
<li><b>Concurrency:</b> Multiple entry gates pe spot assignment mein mutex / atomic lock.</li></ol>`,code:`#include <bits/stdc++.h>
using namespace std;
enum class Size { Small, Medium, Large };
struct Vehicle { string plate; Size size; };
struct Spot { int id; Size size; bool free = true; };
struct Ticket { int spotId; string plate; long long inTime; };
class ParkingLot {
    vector<Spot> spots; unordered_map<string, Ticket> active;
public:
    ParkingLot(int s, int m, int l) {
        int id = 0;
        for (int i=0;i<s;i++) spots.push_back({id++, Size::Small});
        for (int i=0;i<m;i++) spots.push_back({id++, Size::Medium});
        for (int i=0;i<l;i++) spots.push_back({id++, Size::Large});
    }
    optional<Ticket> park(const Vehicle& v, long long now) {
        for (auto& sp : spots)
            if (sp.free && sp.size >= v.size) { sp.free=false; return active[v.plate]={sp.id, v.plate, now}; }
        return nullopt;
    }
    long long unpark(const string& plate, long long now, int rate) {
        Ticket t = active.at(plate); active.erase(plate); spots[t.spotId].free = true;
        return max(1LL, (now - t.inTime + 59) / 60) * rate;
    }
};
int main() {
    ParkingLot lot(1, 1, 1);
    auto t = lot.park({"GJ01", Size::Medium}, 0);
    cout << "spot=" << t->spotId << " fee=" << lot.unpark("GJ01", 130, 20) << endl;
    return 0;
}`},

{q:'18. Association vs Aggregation vs Composition; Composition over Inheritance',a:`<ul>
<li><b>Association:</b> Independent lifetimes, bas use karte hain (Teacher ↔ Student).</li>
<li><b>Aggregation (Weak HAS-A):</b> Whole-part, par part akele zinda reh sakta hai (Department &amp; Professor — pointer/ref).</li>
<li><b>Composition (Strong HAS-A):</b> Whole gaya toh part bhi khatam (House &amp; Rooms — value member / <code>unique_ptr</code>).</li>
<li><b>Composition over Inheritance:</b> Tight coupling se bachata hai aur runtime behaviour swap karna aasan karta hai.</li></ul>`},

{q:'19. Inheritance Access Modes: Private inheritance kab?',a:`<p><code>public</code> base -> public stays public, protected stays protected. <code>protected</code> -> both become protected. <code>private</code> -> both become private. Private inheritance ka matlab "implemented-in-terms-of" hota hai (composition generally better hai).</p>`},

{q:'20. inline Functions vs Macros; volatile keyword',a:`<p>Macros blind text substitution karte hain (no type safety, <code>SQ(x++)</code> double increment bug). <code>inline</code> compiler ko hint hai with full type safety. <code>volatile</code> compiler optimizations rokta hai (hardware registers ke liye), par yeh <b>thread-safe nahi</b> hota — threads ke liye <code>std::atomic</code> chahiye.</p>`},

{pdf:1,q:'21. [PDF ROUND 2 DEEP-DIVE] Friend Functions & Friend Classes — Complete Mastery',a:`<p>PDF Round 2 mein <b>friend functions</b> pe detail grilling hui thi. Yeh saare points razor-sharp rakho:</p><ul>
<li><b>Friend Function kya hai?</b> Ek non-member function (ya kisi dusri class ka member function) jise class apne <code>private</code> aur <code>protected</code> members access karne ki explicit permission deti hai via <code>friend</code> keyword.</li>
<li><b>Kab zaroorat padti hai?</b>
  1) <b>Operator overloading</b> jahan left operand dusri class ho — jaise <code>cout &lt;&lt; obj</code> (left operand <code>ostream</code> hai, aapki class nahi!).<br>
  2) Jab ek function ko <b>do alag classes ke private data</b> ko ek saath compare/bridge karna ho (e.g. <code>compareBalance(BankA&amp;, BankB&amp;)</code>).<br>
  3) Unit testing ya tightly coupled Factory/Builder helpers ke liye.</li>
<li><b>5 Golden Rules (Interviewer ke favorite cross-questions!):</b>
  1) <b>Not Symmetric / Mutual:</b> Agar B, A ka friend hai, toh zaroori nahi A, B ka friend ho.<br>
  2) <b>Not Transitive:</b> A friend of B, and B friend of C ⇏ A friend of C.<br>
  3) <b>Not Inherited:</b> Base ka friend Derived ke naye private members access nahi kar sakta (aur Derived classes friends ko inherit nahi kartin!).<br>
  4) <b>Scope Independent:</b> Class ke andar <code>private</code> ya <code>public</code> kahin bhi declare karo, farq nahi padta (kyunki friend member hi nahi hai — iske paas <code>this</code> pointer nahi hota!).<br>
  5) <b>Granted, Not Taken:</b> Koi bahari function khud ko friend declare nahi kar sakta; class ko khud likhna padta hai.</li>
<li><b>Kya friend OOP encapsulation todta hai?</b> Smart answer: <i>"Sir, agar overuse karein toh encapsulation weak hoti hai. Par jab carefully sirf tight interfaces (jaise operator&lt;&lt; ya symmetric binary operators) ke liye use karein, toh yeh actually encapsulation improve karta hai kyunki humein unwanted public getters nahi expose karne padte!"</i></li></ul>`,code:`#include <iostream>
using namespace std;

class B; // forward declaration zaroori jab do classes bridge hon
class A {
    int secretA = 15;
    friend int addSecrets(const A&, const B&); // granted by A
};
class B {
    int secretB = 27;
    friend int addSecrets(const A&, const B&); // granted by B
    friend class Inspector;                    // poori Inspector class friend
};

int addSecrets(const A& a, const B& b) {
    return a.secretA + b.secretB; // bina public getters ke dono ke private access!
}
class Inspector {
public:
    void showB(const B& b) { cout << "B=" << b.secretB << endl; }
};

int main() {
    A a; B b;
    cout << "Sum=" << addSecrets(a, b) << " ";
    Inspector().showB(b); // Sum=42 B=27
    return 0;
}`},

{q:'22. Modern C++ Essentials (auto, nullptr, move semantics, lambdas)',a:`<ul>
<li><code>nullptr</code> (type <code>nullptr_t</code>) use karo <code>NULL</code> (integer 0) ki jagah taaki overload ambiguity na aaye.</li>
<li><code>std::move(x)</code> kuch move nahi karta — sirf x ko rvalue reference <code>T&amp;&amp;</code> mein cast karta hai taaki move constructor cheap pointer-steal kar sake instead of deep copy!</li>
<li><b>Lambda:</b> <code>[&amp;](int x) { return x &gt; k; }</code> — <code>[=]</code> value capture, <code>[&amp;]</code> reference capture. Loop ya thread mein dangling reference se bachne ke liye explicit capture karo.</li></ul>`}
];

window.TH.os = [
{q:'1. OS kya karta hai? Kernel vs User Mode; System Calls',a:`<ul><li>OS processes (scheduling), memory (virtual memory), filesystems, I/O devices aur protection manage karta hai.</li><li><b>Dual mode:</b> CPU mein <b>User mode</b> (restricted) aur <b>Kernel mode</b> (privileged instructions allowed) hote hain. App ko kernel service (<code>read, write, fork, open</code>) chahiye toh woh <b>System Call</b> (trap) maarta hai jo mode switch karke kernel run karta hai.</li><li><b>Monolithic kernel (Linux):</b> sab kernel space mein -> fast, ek driver bug sab crash kar sakta hai. <b>Microkernel:</b> sirf IPC/scheduling kernel mein, drivers user space mein -> robust par message-passing overhead.</li></ul>`},
{q:'2. Process vs Thread; PCB; Process States',a:`<ul><li><b>Process:</b> execution program jiska apna isolated address space (code, data, heap, stack), open files aur PCB hota hai.</li><li><b>Thread:</b> process ke andar lightweight execution unit. Threads <b>code, data, heap aur open files share</b> karte hain, par har thread ka apna <b>Stack, Registers aur Program Counter (PC)</b> hota hai.</li><li><b>PCB (Process Control Block):</b> PID, state, PC, registers, priority/scheduling info, page table pointer, open files list.</li><li><b>States:</b> New → Ready → Running → Waiting (I/O) → Ready … → Terminated. Running → Ready preemption (time quantum khatam) pe hota hai.</li></ul>`},
{q:'3. Context Switch: Steps aur yeh Mehnga kyun hai?',a:`<ol><li>Interrupt/syscall CPU ko kernel mode mein lata hai.</li><li>Current process ke registers aur PC uske PCB mein save hote hain.</li><li>Scheduler next process choose karta hai.</li><li>Next process ke registers, PC aur page table base load hote hain (TLB flush ho sakta hai!).</li><li>User mode mein return.</li></ol><p>Asli mehnga cost direct microseconds nahi balki <b>cold CPU caches aur TLB misses</b> hain. Same process ke threads switch karne pe address space nahi badalta isliye bahut sasta hai.</p>`},
{q:'4. fork, exec, wait; Zombie vs Orphan; Fork Counting Tricks',a:`<ul><li><code>fork()</code> copy-on-write se process clone karta hai: child ko <b>0</b> aur parent ko <b>child PID</b> return karta hai. <code>exec()</code> memory image ko naye program se replace karta hai. <code>wait()</code> child ke exit status collect karta hai.</li><li><b>Zombie:</b> child exit ho gaya par parent ne <code>wait()</code> nahi chalaya (process table entry zinda hai). <b>Orphan:</b> parent pehle mar gaya -> <code>init/systemd (PID 1)</code> adopt karke reap karta hai.</li><li><b>Counting:</b> n sequential <code>fork()</code> = <b>2ⁿ total processes</b> (2ⁿ − 1 children). Trick: <code>if (fork() &amp;&amp; fork()) fork();</code> = <b>4 processes</b> (kyunki child ko 0 milne pe <code>&amp;&amp;</code> short-circuit ho jata hai!).</li></ul>`},
{q:'5. Inter-Process Communication (IPC)',a:`<ul><li><b>Pipes:</b> unidirectional byte stream (anonymous <code>ls | grep</code>, named FIFO).</li><li><b>Shared Memory:</b> <b>Sabse fast</b> IPC kyunki setup ke baad har message pe syscall nahi lagta — bas semaphores se sync chahiye.</li><li><b>Message Queues, Sockets (TCP/UDP/Unix), Signals (SIGINT/SIGKILL).</b></li></ul>`},
{q:'6. CPU Scheduling (Worked Example)',a:`<p>P1(0,8), P2(1,4), P3(2,9), P4(3,5) [TAT = Completion − Arrival, Waiting = TAT − Burst]:</p>
<div class="scroll"><table><thead><tr><th>Algo</th><th>Avg Wait</th><th>Key Point</th></tr></thead><tbody>
<tr><td>FCFS</td><td class="n">8.75</td><td>Simple, par <b>Convoy Effect</b> (chhote jobs bade ke piche phans jaate hain)</td></tr>
<tr><td>SJF (Non-preemptive)</td><td class="n">7.75</td><td>Burst time pehle se pata hona mushkil (exponential avg se predict)</td></tr>
<tr><td>SRTF (Preemptive SJF)</td><td class="n">6.50</td><td><b>Minimum avg waiting time</b>, par long jobs ko starve kar sakta hai</td></tr>
<tr><td>Round Robin (q=4)</td><td class="n">11.75</td><td>Best response time; q bada toh FCFS, chhota toh context-switch overhead</td></tr></tbody></table></div><p>Priority scheduling mein starvation rokne ke liye <b>Aging</b> (time ke saath priority badhana) use karte hain.</p>`},
{q:'7. Race Condition & Critical Section Requirements',a:`<p><code>count++</code> atomic nahi (load, add, store) — interleaving se updates lost hote hain. Critical section solution ko 3 cheezein chahiye: <b>Mutual Exclusion</b>, <b>Progress</b>, aur <b>Bounded Waiting</b>. Real CPUs mein hardware atomics (Test-and-Set, Compare-and-Swap / CAS) use hote hain.</p>`},
{q:'8. Mutex vs Semaphore vs Spinlock vs Monitor',a:`<ul><li><b>Mutex:</b> Locking mechanism with <b>ownership</b> (jis thread ne lock kiya wahi unlock karega).</li><li><b>Semaphore:</b> Integer counter with <code>wait(P)</code> &amp; <code>signal(V)</code>. Counting semaphore N resources manage karta hai; Binary semaphore signalling ke liye use hota hai (koi ownership nahi!).</li><li><b>Spinlock:</b> Sleep ki jagah CPU loop mein busy-wait karta hai — multi-core pe bahut chhote critical sections ke liye best.</li><li><b>Condition Variable:</b> Hamesha <code>while (!cond) wait(cv, mtx);</code> mein chalao (spurious wakeups ki wajah se!).</li></ul>`},
{q:'9. Producer–Consumer Problem (Lock Order Trap)',a:`<p><code>empty=N, full=0, mutex=1</code>. Producer pehle <code>wait(empty)</code> phir <code>wait(mutex)</code> karta hai (signal reverse order). Agar galti se <code>wait(mutex)</code> pehle likh diya aur buffer full mila, toh producer mutex pakad ke so jayega aur consumer andar aa hi nahi payega -> <b>Deadlock</b>!</p>`},
{q:'10. Readers–Writers & Dining Philosophers',a:`<p>Readers-Writers mein multiple readers saath padh sakte hain par writer exclusive hai (DBs mein MVCC readers ko block hone se bachata hai). Dining Philosophers mein 5 log 5 forks pe circular wait se deadlock karte hain -> fix: ek philosopher pehle right fork uthaye (resource ordering).</p>`},
{q:'11. Deadlock: 4 Conditions, Prevention, Banker\'s Algorithm, Recovery',a:`<ul><li><b>4 Coffman Conditions (saari hold hon tabhi deadlock):</b> Mutual Exclusion, Hold &amp; Wait, No Preemption, Circular Wait.</li><li><b>Prevention:</b> Koi ek tod do — real code mein sabse practical hai <b>Global Lock Ordering</b> (Circular wait todna).</li><li><b>Avoidance:</b> Banker's Algorithm check karta hai ki request grant karne ke baad system <b>Safe State</b> mein hai ya nahi (safe sequence e.g. P1→P3→P0→P2→P4).</li><li><b>Livelock:</b> Threads active hote hue bhi ek dusre ko raasta dete-dete progress nahi karte.</li></ul>`},
{q:'12. Memory Allocation & Fragmentation',a:`<p>First fit (fast), Best fit (chhote useless holes chhodta hai), Worst fit. <b>External fragmentation:</b> total free memory kaafi hai par contiguous nahi (Compaction / Paging se fix). <b>Internal fragmentation:</b> allocated block/page ke andar bachi khali jagah.</p>`},
{q:'13. Paging, Multi-level Page Tables, TLB & Effective Access Time',a:`<ul><li>Logical address = Page number <code>p</code> + Offset <code>d</code>. Physical = <code>frame × pageSize + d</code>.</li><li>32-bit address + 4 KB (2¹²) page -> 20 bits page number -> 1M entries (~4 MB table per process!) -> isliye <b>Multi-level paging</b> use hoti hai taaki sirf active parts allocate hon.</li><li><b>TLB EAT calculation:</b> 20 ns TLB, 100 ns RAM, 80% hit rate -> <code>0.8×(20+100) + 0.2×(20+100+100) = 140 ns</code> (miss pe page table ke liye extra RAM read!).</li></ul>`},
{q:'14. Segmentation vs Paging',a:`<p>Segmentation variable-sized logical units (code, stack, heap) banata hai (external fragmentation hoti hai). Paging fixed-size physical frames banata hai (external fragmentation zero, programmer ke liye transparent).</p>`},
{q:'15. Virtual Memory & Page Fault Steps',a:`<p>Demand paging: page tabhi load hota hai jab access ho. Page Fault steps: 1) MMU invalid PTE dekh ke trap maarta hai -> 2) OS check karta hai access legal hai (warna Segfault!) -> 3) Free frame dhundho (ya victim replace karke dirty ho toh disk pe write karo) -> 4) Disk se page load karo -> 5) PTE valid mark karke instruction restart karo.</p>`},
{q:'16. Page Replacement (FIFO, LRU, Optimal) & Belady\'s Anomaly',a:`<p>Ref string (3 frames): FIFO (15 faults), LRU (12), Optimal (9 — future pata hona chahiye isliye impractical; Clock/Second-chance se LRU approximate karte hain). <b>Belady's Anomaly:</b> FIFO mein frames badhane par bhi page faults badh sakte hain! LRU aur Optimal stack algorithms hain isliye unme yeh nahi hota.</p>`},
{q:'17. Thrashing & Working-Set Model',a:`<p>Jab processes ke paas apne active pages ke liye enough frames nahi hote, toh CPU lagatar page faults serve karne mein idle baith jata hai (aur OS low CPU dekh ke aur processes admit kar leta hai!). Fix: Working-Set model ya Page-Fault Frequency control.</p>`},
{q:'18. Disk Scheduling',a:`<p>FCFS, SSTF (starvation possible), SCAN (elevator), C-SCAN (uniform wait), LOOK. SSDs mein mechanical seek time nahi hota toh inka role kam hai.</p>`},
{q:'19. File Systems: Inodes, Hard Links vs Soft Links',a:`<p><b>Inode</b> mein metadata (size, permissions, owner, timestamps) + block pointers hote hain — <b>file name nahi hota</b> (directory entry name → inode map karti hai). <b>Hard link:</b> same inode ka dusra naam (alag FS ya directories pe nahi lagta; data tabhi delete hota hai jab link count 0 ho). <b>Soft (Symbolic) link:</b> ek alag file jisme target path likha hota hai (target delete hone pe dangle ho jata hai).</p>`},
{q:'20. User Threads vs Kernel Threads; Concurrency vs Parallelism',a:`<p>User threads fast switch karte hain par ek ke syscall pe poora process block ho jata hai aur multi-core use nahi ho paata. Linux/Windows 1:1 kernel threads use karte hain. <b>Concurrency:</b> managing multiple tasks (interleaving on 1+ cores). <b>Parallelism:</b> running multiple tasks literally at the same instant on multiple cores.</p>`},
{q:'21. Interrupts vs Polling; DMA; Spooling & Buffering',a:`<p>Polling CPU cycles waste karta hai; Interrupts mein device signal bhejti hai (ISR chalta hai). <b>DMA</b> poora block seedha RAM mein copy karke sirf end mein 1 interrupt deta hai. Buffering speed mismatch smooth karta hai; Spooling slow devices (printer) ke liye disk queue rakhta hai.</p>`},
{q:'22. Computer Boot Process',a:`<p>Power on -> BIOS/UEFI (POST hardware check) -> Bootloader (GRUB from MBR/EFI) -> Loads Kernel + initramfs -> Mount root FS -> Start <code>init / systemd (PID 1)</code> -> Login/services.</p>`},
{q:'23. Locality of Reference & Cache Lines',a:`<p><b>Temporal</b> (abhi use hua phir hoga) aur <b>Spatial</b> (paas wala data jaldi use hoga) locality ki wajah se CPU 64-byte cache lines load karta hai. Isliye C++ mein row-major 2D traversal column-major se kai guna fast chalta hai!</p>`}
];
