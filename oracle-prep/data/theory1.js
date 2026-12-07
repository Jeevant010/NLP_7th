window.TH = window.TH || {};
window.TH.oop = [
{q:'1. The four pillars of OOP, each with a real example',a:`<ul>
<li><b>Encapsulation</b>: keep data and the methods that change it together, and hide the data behind an interface. A BankAccount keeps <code>balance</code> private and exposes deposit() and withdraw(), which validate the amount, so the balance can never be set to −500 from outside.</li>
<li><b>Abstraction</b>: show <i>what</i> something does, not <i>how</i>. You call <code>car.start()</code> without knowing about fuel injection. In C++ this means abstract classes and interfaces. In design it means hiding complexity behind a simple API.</li>
<li><b>Inheritance</b>: a new class reuses and extends an existing one (is-a). SavingsAccount is-a BankAccount and adds addInterest().</li>
<li><b>Polymorphism</b>: one interface, many forms. <code>shape-&gt;area()</code> runs Circle::area or Square::area depending on the actual object.</li></ul>
<p><b>Encapsulation vs abstraction</b> (a favourite follow-up): encapsulation is about <i>hiding data</i> (access control, implementation level). Abstraction is about <i>hiding complexity</i> (design level). Encapsulation is one way to achieve abstraction.</p>`},
{q:'2. How do virtual functions work internally (vtable and vptr)?',a:`<ul>
<li>A class with at least one virtual function gets a <b>vtable</b>: a static table of function pointers, one per class.</li>
<li>Every object of that class has a hidden <b>vptr</b> pointing to its class's vtable. It's set by the constructor, which is why virtual calls inside a constructor don't dispatch to derived classes.</li>
<li><code>p-&gt;f()</code> compiles to "follow p's vptr, read the slot for f, call it". That's one extra indirection, and the function can't be inlined.</li>
<li>Costs: one pointer per object (8 bytes on 64-bit), one table per class, and a small call overhead.</li>
<li>Early (static) binding resolves the call at compile time: non-virtual functions, overloads, templates. Late (dynamic) binding resolves it at run time through the vtable.</li></ul>`,code:`#include <iostream>
using namespace std;
struct Shape { virtual double area() const = 0; virtual ~Shape() = default; };
struct Circle : Shape { double r; Circle(double r) : r(r) {} double area() const override { return 3.14159 * r * r; } };
struct Square : Shape { double s; Square(double s) : s(s) {} double area() const override { return s * s; } };
int main() {
    Shape* shapes[] = { new Circle(1), new Square(2) };
    for (Shape* s : shapes) cout << s->area() << endl;   // 3.14159 then 4
    cout << sizeof(Square) << endl;   // 16 on 64-bit: vptr (8) + double (8)
    for (Shape* s : shapes) delete s;
}`},
{q:'3. Overloading vs overriding vs hiding; override and final',a:`<ul>
<li><b>Overloading</b>: same name, different parameter lists, in the same scope. Resolved at compile time. The return type alone can't differ.</li>
<li><b>Overriding</b>: a derived class redefines a <b>virtual</b> base function with the same signature. Resolved at run time.</li>
<li><b>Hiding</b>: a derived function with the same name but a different signature (or a non-virtual base function) <i>hides</i> every base overload of that name. Bring them back with <code>using Base::f;</code>.</li>
<li><code>override</code> makes the compiler check that you really are overriding, which catches typos and signature mismatches. <code>final</code> stops further overriding or inheritance.</li></ul>`},
{q:'4. Abstract class vs interface',a:`<ul><li>C++ has no interface keyword. An <b>abstract class</b> has at least one pure virtual function (<code>virtual void f() = 0;</code>) and can't be instantiated. A class with only pure virtual functions and no data acts as an interface.</li>
<li>In Java: an abstract class can have state, constructors and concrete methods, and a class extends only one. An interface (Java 8+) can have default and static methods but no instance state, and a class can implement many.</li>
<li>Use an abstract class when subclasses share code and state, such as a base Employee with a name and an id. Use an interface for a capability many unrelated classes share, such as Comparable or Serializable.</li>
<li>Can a pure virtual function have a body? Yes, and a <b>pure virtual destructor must</b> have one, because derived destructors call it.</li></ul>`},
{q:'5. Kinds of constructor, initialiser lists, and why the copy constructor takes const&',a:`<ul><li>Default, parameterised, copy (<code>T(const T&amp;)</code>), move (<code>T(T&amp;&amp;)</code>), delegating and converting constructors.</li>
<li><b>Initialiser list</b>: <code>Point(int x, int y) : x(x), y(y) {}</code>. It's required for const members, reference members and base classes without a default constructor. It also avoids default-constructing a member and then assigning it. Members are initialised in <b>declaration order</b>, not the order of the list.</li>
<li>The copy constructor takes a reference because taking it <b>by value</b> would need a copy to make the copy: infinite recursion, so the compiler rejects it. It's const so that temporaries and const objects can be copied.</li>
<li>Can a constructor be private? Yes. Singletons and factory methods use that. Can it be virtual? No: the vptr doesn't exist yet. A destructor can be, and should be when the class is used polymorphically.</li></ul>`},
{q:'6. Shallow vs deep copy; the Rule of 3, 5 and 0',a:`<p>The default copy is <b>member-wise</b>. With a raw pointer member, both objects share the same buffer, and both destructors free it: a <b>double free</b>, plus a dangling pointer.</p>
<ul><li><b>Rule of 3</b>: if you need a custom destructor, copy constructor or copy assignment, you probably need all three.</li><li><b>Rule of 5</b>: add the move constructor and move assignment for efficiency.</li><li><b>Rule of 0</b>: use std::string, vector and unique_ptr so the defaults are correct and you write none of them. This is the preferred approach.</li></ul>`,code:`#include <iostream>
#include <cstring>
using namespace std;
class Str {
    char* data;
public:
    Str(const char* s) { data = new char[strlen(s) + 1]; strcpy(data, s); }
    Str(const Str& o) {                    // deep copy: own buffer
        data = new char[strlen(o.data) + 1]; strcpy(data, o.data);
    }
    Str& operator=(Str o) {                // copy-and-swap: handles self-assignment
        swap(data, o.data); return *this;
    }
    ~Str() { delete[] data; }
    void set0(char c) { data[0] = c; }
    const char* c_str() const { return data; }
};
int main() {
    Str a("hello"); Str b = a;   // copy constructor
    b.set0('j');
    cout << a.c_str() << " " << b.c_str() << endl;   // hello jello (independent)
}`},
{q:'7. The diamond problem and virtual inheritance',a:`<p>B and C both inherit from A, and D inherits from B and C. Without special handling, D holds <b>two A sub-objects</b>, so <code>d.a</code> is ambiguous. Declaring <code>class B : virtual public A</code> and the same for C makes D share a <b>single</b> A. The most-derived class (D) is then responsible for constructing A. Java avoids the problem by allowing single class inheritance only; interfaces have no state.</p>`,code:`#include <iostream>
using namespace std;
struct A { int a = 1; A() { cout << "A "; } };
struct B : virtual A { B() { cout << "B "; } };
struct C : virtual A { C() { cout << "C "; } };
struct D : B, C { D() { cout << "D "; } };
int main() { D d; cout << d.a << endl; }   // A B C D 1  (A constructed once)`},
{q:'8. static members, the this pointer, const and mutable, friend',a:`<ul>
<li><b>static data member</b>: one copy shared by every object, defined once outside the class (or with <code>inline static</code> in C++17). A typical use is an object counter.</li>
<li><b>static member function</b>: has no <code>this</code>, so it can only use static members. Call it as <code>Class::f()</code>.</li>
<li><b>this</b>: a pointer to the current object, which is const inside const member functions. Returning <code>*this</code> enables chaining.</li>
<li><b>const member function</b>: promises not to change the object, and can be called on const objects. <b>mutable</b> members can still change: caches, mutexes, counters.</li>
<li><b>friend</b>: grants a function or class access to private members. It's commonly used for <code>operator&lt;&lt;</code>. Friendship isn't inherited or transitive, and it bends encapsulation, so use it sparingly.</li></ul>`},
{q:'9. Operator overloading with a worked example',a:`<p>Overload operators when they read naturally, such as a + b for vectors or money. <code>operator&lt;&lt;</code> must be a non-member (often a friend), because the left operand is the ostream. You can't overload <code>::</code>, <code>.</code>, <code>.*</code>, <code>?:</code> or <code>sizeof</code>.</p>`,code:`#include <iostream>
using namespace std;
struct Vec {
    int x, y;
    Vec operator+(const Vec& o) const { return {x + o.x, y + o.y}; }
    bool operator==(const Vec& o) const { return x == o.x && y == o.y; }
    friend ostream& operator<<(ostream& os, const Vec& v) { return os << "(" << v.x << "," << v.y << ")"; }
};
int main() { Vec a{1,2}, b{3,4}; cout << a + b << " " << (a == b) << endl; }  // (4,6) 0`},
{q:'10. Smart pointers and RAII',a:`<ul>
<li><b>RAII</b> (Resource Acquisition Is Initialisation): tie each resource (memory, a file, a lock) to an object's lifetime. The destructor releases it, even when an exception is thrown. Examples: lock_guard, fstream, vector.</li>
<li><b>unique_ptr</b>: sole ownership. It can be moved but not copied, and has zero overhead. Use it by default.</li>
<li><b>shared_ptr</b>: shared ownership through a reference count in a control block (which costs an atomic increment and decrement). The object is deleted when the count reaches 0. Prefer <code>make_shared</code>, which does one allocation.</li>
<li><b>weak_ptr</b>: observes without owning, breaking <b>reference cycles</b>. With a shared_ptr in each direction between a parent and a child, neither count reaches 0, which leaks memory.</li></ul>`,code:`#include <iostream>
#include <memory>
using namespace std;
struct Node { ~Node() { cout << "freed "; } };
int main() {
    unique_ptr<Node> u = make_unique<Node>();
    unique_ptr<Node> u2 = move(u);          // ownership moves; u is now null
    shared_ptr<Node> s1 = make_shared<Node>();
    { shared_ptr<Node> s2 = s1; cout << s1.use_count() << " "; }  // 2
    cout << s1.use_count() << " ";                                  // 1
}   // prints: 2 1 freed freed`},
{q:'11. new/delete vs malloc/free; stack vs heap; leaks and dangling pointers',a:`<ul>
<li><b>new</b> allocates <i>and</i> calls the constructor, is type-safe, and throws bad_alloc on failure. <b>malloc</b> only allocates raw bytes and returns NULL on failure. Never mix them (new with free). Use delete[] for new[].</li>
<li><b>Stack</b>: automatic, very fast (moving a pointer), limited in size (about 1–8 MB), freed when the scope ends. <b>Heap</b>: managed manually or with smart pointers, larger, slower, can fragment.</li>
<li><b>Memory leak</b>: heap memory that's no longer reachable and never freed. <b>Dangling pointer</b>: a pointer to memory that has already been freed, or to a local that has gone out of scope. <b>Wild pointer</b>: an uninitialised pointer.</li>
<li>Tools: Valgrind and AddressSanitizer (<code>-fsanitize=address</code>).</li></ul>`},
{q:'12. References vs pointers',a:`<ul><li>A reference must be initialised, can't be null and can't be re-seated. It's an alias.</li><li>A pointer can be null, can be re-pointed, supports arithmetic, and has its own address and size.</li><li>Use references for parameters and return values that always refer to something. Use pointers when "nothing" is a valid value or you need to re-point.</li><li>Pass large objects as <code>const T&amp;</code> to avoid copies.</li></ul>`},
{q:'13. Templates, and STL container complexities',a:`<p>Templates generate code per type at compile time (generic programming). Errors show up when the template is instantiated, which is why the messages are long.</p>
<div class="scroll"><table><thead><tr><th>Container</th><th>Structure</th><th>Lookup</th><th>Insert / erase</th></tr></thead><tbody>
<tr><td>vector</td><td>dynamic array</td><td>O(1) by index</td><td>O(1) amortised at the end, O(n) in the middle</td></tr>
<tr><td>deque</td><td>blocks of arrays</td><td>O(1) by index</td><td>O(1) at both ends</td></tr>
<tr><td>list</td><td>doubly linked list</td><td>O(n)</td><td>O(1) given an iterator</td></tr>
<tr><td>set / map</td><td>red-black tree</td><td>O(log n)</td><td>O(log n), kept ordered</td></tr>
<tr><td>unordered_set / unordered_map</td><td>hash table</td><td>O(1) average, O(n) worst</td><td>O(1) average</td></tr>
<tr><td>priority_queue</td><td>binary heap</td><td>O(1) top</td><td>O(log n) push and pop</td></tr></tbody></table></div>
<p>Why is vector's push_back amortised O(1)? Capacity doubles when it's full, so n pushes copy fewer than 2n elements in total.</p>`},
{q:'14. Exceptions in C++; why destructors shouldn\'t throw',a:`<ul><li>Use try, throw and catch. Catch by <b>const reference</b> to avoid slicing. Order catch blocks from the most specific to the most general.</li><li>During <b>stack unwinding</b>, destructors run. If a destructor throws while another exception is active, <code>std::terminate</code> is called. Destructors are noexcept by default.</li><li><code>noexcept</code> lets containers <b>move</b> elements instead of copying them during reallocation.</li><li>Exception safety levels: no-throw, strong (commit or roll back, as with copy-and-swap), and basic (no leaks).</li></ul>`},
{q:'15. SOLID, with a violation and the fix for each',a:`<ul>
<li><b>S</b>ingle responsibility: a Report class that also emails itself has two reasons to change. Split it into Report and ReportMailer.</li>
<li><b>O</b>pen/closed: an <code>if (type == CIRCLE) … else if (SQUARE)</code> area function must be edited for every new shape. Give Shape a virtual area() instead.</li>
<li><b>L</b>iskov substitution: Square inheriting from Rectangle breaks code that sets the width and expects the height to stay the same. Don't model that relationship with inheritance.</li>
<li><b>I</b>nterface segregation: a Printer interface with fax() forces simple printers to stub it out. Split it into Printable and Faxable.</li>
<li><b>D</b>ependency inversion: OrderService creating a MySQLRepo directly is tightly coupled. Depend on a Repo interface and inject it, which also makes testing with mocks easy.</li></ul>`},
{q:'16. Design patterns: Singleton (thread-safe), Factory, Observer, Strategy',a:`<ul>
<li><b>Singleton</b>: exactly one instance (a logger, a configuration). The C++11 "Meyers singleton" uses a function-local static, which is initialised thread-safely. Downsides: global state, and harder testing.</li>
<li><b>Factory</b>: one function decides which concrete class to create, so callers depend only on the interface.</li>
<li><b>Observer</b>: subscribers register with a subject and are notified on change, as with event listeners or pub/sub.</li>
<li><b>Strategy</b>: swap algorithms at run time behind one interface, such as different pricing or sorting strategies.</li>
<li>Others worth naming: Builder (complex construction), Adapter (wrapping an incompatible interface), Decorator (adding behaviour by wrapping).</li></ul>`,code:`#include <iostream>
#include <memory>
#include <string>
using namespace std;

class Logger {                                   // Singleton
    Logger() {}                                  // private constructor
public:
    Logger(const Logger&) = delete;              // no copies
    Logger& operator=(const Logger&) = delete;
    static Logger& get() { static Logger inst; return inst; }  // thread-safe since C++11
    void log(const string& m) { cout << "[log] " << m << endl; }
};

struct Vehicle { virtual string name() const = 0; virtual ~Vehicle() = default; };
struct Car  : Vehicle { string name() const override { return "Car"; } };
struct Bike : Vehicle { string name() const override { return "Bike"; } };
unique_ptr<Vehicle> makeVehicle(const string& type) {        // Factory
    if (type == "car") return make_unique<Car>();
    return make_unique<Bike>();
}

int main() {
    Logger::get().log("start");
    cout << makeVehicle("car")->name() << " " << makeVehicle("bike")->name() << endl;
}`},
{q:'17. Low-level design: a parking lot, step by step',a:`<ol><li><b>Clarify</b>: how many floors, which vehicle and spot sizes, how tickets and payment work, and whether there's more than one entry.</li><li><b>Classes from the nouns</b>: ParkingLot, Floor, Spot, Vehicle (Car, Bike, Truck), Ticket, PaymentStrategy.</li><li><b>Relationships</b>: the lot has floors, each floor has spots (composition). Car is-a Vehicle.</li><li><b>Behaviour</b>: park(vehicle) finds a fitting free spot and returns a Ticket. unpark(ticket) frees the spot and computes the fee.</li><li><b>Patterns</b>: Singleton for the lot, Strategy for pricing, and Factory for vehicles. Concurrency: lock per floor, or use atomic spot assignment, when there are several entry gates.</li></ol>`,code:`#include <bits/stdc++.h>
using namespace std;
enum class Size { Small, Medium, Large };
struct Vehicle { string plate; Size size; };
struct Spot { int id; Size size; bool free = true; };
struct Ticket { int spotId; string plate; long long inTime; };

class ParkingLot {
    vector<Spot> spots;
    unordered_map<string, Ticket> active;          // plate -> ticket
public:
    ParkingLot(int s, int m, int l) {
        int id = 0;
        for (int i = 0; i < s; i++) spots.push_back({id++, Size::Small});
        for (int i = 0; i < m; i++) spots.push_back({id++, Size::Medium});
        for (int i = 0; i < l; i++) spots.push_back({id++, Size::Large});
    }
    optional<Ticket> park(const Vehicle& v, long long now) {
        for (auto& sp : spots)
            if (sp.free && sp.size >= v.size) {    // smallest spot that fits (spots sorted by size)
                sp.free = false;
                Ticket t{sp.id, v.plate, now};
                active[v.plate] = t;
                return t;
            }
        return nullopt;                            // lot full for this size
    }
    long long unpark(const string& plate, long long now, int ratePerHour) {
        Ticket t = active.at(plate);
        active.erase(plate);
        spots[t.spotId].free = true;
        long long hours = max(1LL, (now - t.inTime + 59) / 60);   // minutes -> hours, at least 1
        return hours * ratePerHour;
    }
};

int main() {
    ParkingLot lot(1, 1, 1);
    auto t = lot.park({"KA01", Size::Medium}, 0);
    cout << "spot " << t->spotId << endl;          // spot 1
    cout << "fee " << lot.unpark("KA01", 130, 20) << endl;   // 130 min -> 3 h -> 60
}`},
{q:'18. Association, aggregation and composition; is-a vs has-a',a:`<ul><li><b>Association</b>: objects use each other with independent lifetimes. A Teacher and a Student.</li><li><b>Aggregation</b> (a weak has-a): a whole and parts, but the parts can exist alone. A Department and its Professors.</li><li><b>Composition</b> (a strong has-a): the parts die with the whole. A House and its Rooms. In C++, a member object or a unique_ptr.</li><li><b>Prefer composition over inheritance</b>: it's more flexible, can change at run time, and avoids fragile base classes. Use inheritance only for a true is-a relationship that satisfies Liskov substitution.</li></ul>`},
{q:'19. Inheritance access modes: what does private inheritance mean?',a:`<div class="scroll"><table><thead><tr><th>Base member</th><th>public inheritance</th><th>protected inheritance</th><th>private inheritance</th></tr></thead><tbody>
<tr><td>public</td><td>public</td><td>protected</td><td>private</td></tr><tr><td>protected</td><td>protected</td><td>protected</td><td>private</td></tr><tr><td>private</td><td>not accessible</td><td>not accessible</td><td>not accessible</td></tr></tbody></table></div>
<p>Private inheritance means "is implemented in terms of", not is-a. Composition is usually the better choice. The default is private for class and public for struct.</p>`},
{q:'20. inline functions vs macros; what is volatile?',a:`<ul><li>A macro is plain text substitution: no type checking, and double evaluation (<code>SQUARE(x++)</code> increments twice). An inline function is type-safe and evaluates its arguments once. <code>inline</code> is only a hint, and the compiler decides.</li><li><code>volatile</code> tells the compiler that the value can change outside the program's control (hardware registers, signal handlers), so it won't optimise reads away. It does <b>not</b> make code thread-safe. Use std::atomic for that.</li></ul>`}
];

window.TH.os = [
{q:'1. What does an OS do? Kernel vs user mode; system calls',a:`<ul><li>An OS manages processes (scheduling), memory (allocation, virtual memory), files, devices (drivers, I/O), security and protection, and networking.</li><li>The CPU has two modes. In <b>kernel mode</b> any instruction can run, including privileged ones. In <b>user mode</b> only restricted instructions can. An application crossing into the kernel uses a <b>system call</b> (read, write, fork, open): a trap that switches mode, runs kernel code and returns.</li><li>Why have two modes? So a buggy or malicious program can't crash the machine or read other programs' memory.</li><li>A <b>monolithic kernel</b> (Linux) runs everything in kernel space: fast, but one bug can crash it all. A <b>microkernel</b> keeps only the essentials (IPC, scheduling) in the kernel and runs drivers in user space: more robust, but slower because of message passing. Hybrid kernels include Windows NT and macOS XNU.</li></ul>`},
{q:'2. Process vs thread; what is in a PCB; process states',a:`<ul><li>A <b>process</b> is a program in execution, with its own address space (code, data, heap, stack), open files and PCB. A <b>thread</b> is a unit of execution inside a process. Threads <b>share</b> code, data, heap and files, but each has its own <b>stack, registers and program counter</b>.</li><li>Threads are cheaper to create and switch (no address space change, so no TLB flush) and can talk through shared memory. The risks are race conditions, and one crashing thread takes down the whole process.</li><li>The <b>PCB</b> (process control block) holds the PID, state, program counter, registers, scheduling information (priority), memory information (page table base), open files and accounting data.</li><li><b>States</b>: New → Ready → Running → (I/O or event wait) Waiting → Ready … → Terminated. Running → Ready happens on preemption (time slice expired).</li></ul>`},
{q:'3. Context switch: steps and why it\'s expensive',a:`<ol><li>An interrupt or system call moves the CPU into the kernel.</li><li>Save the current process's registers and PC into its PCB.</li><li>The scheduler picks the next process.</li><li>Load that process's registers, PC and memory mapping (page table base). This may flush the TLB.</li><li>Return to user mode.</li></ol><p>The direct cost is microseconds. The bigger <b>indirect</b> cost is cold caches and TLB misses afterwards. A thread switch within the same process skips the address space change, so it's cheaper.</p>`},
{q:'4. fork, exec and wait; zombie and orphan processes; counting forks',a:`<ul><li><code>fork()</code> duplicates the process (copy-on-write pages). It returns 0 in the child and the child's PID in the parent. <code>exec()</code> replaces the process image with a new program. <code>wait()</code> makes the parent block until a child exits and collects its exit status.</li><li><b>Zombie</b>: the child has exited, but the parent hasn't called wait(), so its process table entry stays. <b>Orphan</b>: the parent died first, so the child is adopted by init (PID 1), which reaps it.</li><li>Counting: n successive fork() calls give <b>2ⁿ processes</b> (2ⁿ − 1 children), so <code>printf("hi")</code> after 3 forks prints 8 times.</li><li>Trick question: <code>if (fork() &amp;&amp; fork()) fork();</code> gives 4 processes in total. The first fork makes the parent and child A. A gets 0, so the && short-circuits. The parent forks again, making B. B gets 0 and stops. The parent forks a third time, making C. That's the parent plus A, B and C.</li></ul>`},
{q:'5. Inter-process communication (IPC)',a:`<ul><li><b>Pipes</b>: one-way byte streams. Anonymous pipes connect related processes (<code>ls | grep</code>), and named pipes (FIFOs) connect any two.</li><li><b>Message queues</b>: kernel-managed queues of structured messages.</li><li><b>Shared memory</b>: the fastest option, since after setup there are no system calls per message. It needs synchronisation (semaphores).</li><li><b>Sockets</b>: work across machines (TCP/UDP) or locally (Unix domain sockets).</li><li><b>Signals</b>: asynchronous notifications (SIGINT, SIGKILL, SIGTERM).</li></ul>`},
{q:'6. CPU scheduling: a fully worked example',a:`<p>Processes (arrival time, burst time): P1 (0, 8), P2 (1, 4), P3 (2, 9), P4 (3, 5). Waiting time = turnaround − burst, and turnaround = completion − arrival.</p>
<div class="scroll"><table><thead><tr><th>Algorithm</th><th>Gantt chart</th><th>Waiting P1, P2, P3, P4</th><th>Average</th></tr></thead><tbody>
<tr><td>FCFS</td><td>P1 0–8, P2 8–12, P3 12–21, P4 21–26</td><td>0, 7, 10, 18</td><td class="n">8.75</td></tr>
<tr><td>SJF (non-preemptive)</td><td>P1 0–8, P2 8–12, P4 12–17, P3 17–26</td><td>0, 7, 15, 9</td><td class="n">7.75</td></tr>
<tr><td>SRTF (preemptive SJF)</td><td>P1 0–1, P2 1–5, P4 5–10, P1 10–17, P3 17–26</td><td>9, 0, 15, 2</td><td class="n">6.5</td></tr>
<tr><td>Round robin, q = 4</td><td>P1 0–4, P2 4–8, P3 8–12, P4 12–16, P1 16–20, P3 20–24, P4 24–25, P3 25–26</td><td>12, 3, 15, 17</td><td class="n">11.75</td></tr></tbody></table></div>
<ul><li>SRTF gives the <b>minimum average waiting time</b>, but it needs to know burst times in advance (in practice they're predicted with an exponential average) and can starve long jobs.</li><li>FCFS suffers the <b>convoy effect</b>: short jobs stuck behind a long one.</li><li>Round robin gives good response time. If the quantum is too large it becomes FCFS; if too small, context-switch overhead dominates.</li><li>Priority scheduling can starve low-priority jobs. <b>Aging</b> fixes this by raising priority with waiting time.</li><li>A multilevel feedback queue moves jobs between queues according to their behaviour. It's what real operating systems use.</li></ul>`},
{q:'7. Race conditions and the critical section problem',a:`<p>Two threads run <code>count++</code>, which is really load, add, store. They interleave like this: T1 loads 5, T2 loads 5, T1 stores 6, T2 stores 6. One increment is lost. That's a <b>race condition</b>.</p><p>A solution to the critical section problem needs: <b>mutual exclusion</b> (one at a time), <b>progress</b> (if nobody is inside, someone who wants to enter eventually can) and <b>bounded waiting</b> (no starvation). Peterson's solution handles two threads in software, but modern CPUs reorder instructions, so real code uses atomic hardware instructions (test-and-set, compare-and-swap) underneath its locks.</p>`},
{q:'8. Mutex vs semaphore vs spinlock vs monitor; condition variables',a:`<ul><li><b>Mutex</b>: a lock with <b>ownership</b>. Only the thread that locked it may unlock it. Used to protect a critical section.</li><li><b>Semaphore</b>: an integer counter with wait/P (decrement, blocking at 0) and signal/V (increment). A <b>counting</b> semaphore limits access to N resources, such as a connection pool of 10. A <b>binary</b> semaphore is 0 or 1, but unlike a mutex it has no owner, so it can be used for signalling between threads.</li><li><b>Spinlock</b>: busy-waits instead of sleeping. It's good when the critical section is very short and you're on multiple cores, because it avoids sleep and wake overhead. It wastes CPU on one core.</li><li><b>Monitor</b>: a language construct (Java's synchronized) that combines a mutex with condition variables.</li><li><b>Condition variable</b>: wait until a condition holds, releasing the mutex while asleep. Always wait in a <code>while</code> loop, because of spurious wakeups.</li></ul>`},
{q:'9. Producer–consumer with semaphores',a:`<p>Use a bounded buffer of size N and three semaphores: <code>empty = N</code> (free slots), <code>full = 0</code> (filled slots) and <code>mutex = 1</code>.</p><pre><code>producer:                      consumer:
  wait(empty)                    wait(full)
  wait(mutex)                    wait(mutex)
    add item to buffer             remove item from buffer
  signal(mutex)                  signal(mutex)
  signal(full)                   signal(empty)</code></pre><p>The order matters. If the producer did wait(mutex) <b>before</b> wait(empty), it could sleep on a full buffer while holding the mutex. The consumer could then never enter, which is a deadlock.</p>`},
{q:'10. Readers–writers and dining philosophers',a:`<ul><li><b>Readers–writers</b>: many readers may read at once, but a writer needs exclusive access. A first readers–writers solution can starve writers. Fixes are writer preference, or fair queueing with a read-write lock. This is exactly the database reader/writer problem, which MVCC solves differently.</li><li><b>Dining philosophers</b>: 5 philosophers and 5 forks. If each picks up their left fork, they deadlock with a circular wait. Fixes: one philosopher picks up the right fork first (breaking the cycle), allow at most 4 at the table, or pick up both forks atomically.</li></ul>`},
{q:'11. Deadlock: conditions, prevention, avoidance (Banker\'s), detection',a:`<p><b>Four necessary conditions</b> (Coffman): mutual exclusion, hold and wait, no preemption, circular wait. Prevention breaks one of them. For example, a <b>global lock ordering</b> breaks circular wait, and is what you do in real code.</p>
<p><b>Avoidance</b> uses the Banker's algorithm: only grant a request if the system stays in a <b>safe state</b>. Example with resources A, B, C (total 10, 5, 7) and available (3, 3, 2):</p>
<div class="scroll"><table><thead><tr><th>Process</th><th>Allocation</th><th>Max</th><th>Need = Max − Allocation</th></tr></thead><tbody>
<tr><td>P0</td><td>0 1 0</td><td>7 5 3</td><td>7 4 3</td></tr><tr><td>P1</td><td>2 0 0</td><td>3 2 2</td><td>1 2 2</td></tr><tr><td>P2</td><td>3 0 2</td><td>9 0 2</td><td>6 0 0</td></tr><tr><td>P3</td><td>2 1 1</td><td>2 2 2</td><td>0 1 1</td></tr><tr><td>P4</td><td>0 0 2</td><td>4 3 3</td><td>4 3 1</td></tr></tbody></table></div>
<p>Walk through it. Available (3,3,2) covers P1's need (1,2,2). P1 finishes and releases its allocation, so available becomes (5,3,2). That covers P3, giving (7,4,3). That covers P0, giving (7,5,3). Then P2 gives (10,5,5), and P4 gives (10,5,7). The safe sequence is <b>P1 → P3 → P0 → P2 → P4</b>. Other safe orders exist.</p>
<p><b>Detection</b>: look for a cycle in the wait-for graph. <b>Recovery</b>: kill a process or preempt its resources. Databases detect deadlocks and roll back one transaction.</p>
<p><b>Livelock</b>: processes keep reacting to each other without making progress, like two people stepping aside in a corridor. <b>Starvation</b>: one process waits forever while others proceed.</p>`},
{q:'12. Memory allocation and fragmentation',a:`<ul><li>Contiguous allocation strategies: <b>first fit</b> (fast), <b>best fit</b> (leaves tiny unusable holes), <b>worst fit</b> (leaves big holes).</li><li><b>External fragmentation</b>: the total free memory is enough, but it isn't contiguous. It's fixed by compaction or by paging.</li><li><b>Internal fragmentation</b>: wasted space inside an allocated block, such as the unused tail of the last page.</li><li>Paging removes external fragmentation but has internal fragmentation of half a page per process on average.</li></ul>`},
{q:'13. Paging: address translation, the TLB, effective access time',a:`<ul><li>A logical address is split into page number p and offset d. The page table maps p to frame f, and the physical address is f × page size + d.</li><li>32-bit addresses with 4 KB pages: the offset takes 12 bits, leaving 20 bits for the page number. That's 2²⁰ ≈ 1M entries. At 4 bytes each, a <b>4 MB page table per process</b>, which is why there's <b>multi-level paging</b>: only the parts of the table in use are allocated.</li><li>The <b>TLB</b> is a small, fast cache of recent page→frame translations. A miss means walking the page table in memory.</li><li><b>Effective access time</b> with a 20 ns TLB, 100 ns memory and an 80% hit ratio: EAT = 0.8 × (20 + 100) + 0.2 × (20 + 100 + 100) = 96 + 44 = <b>140 ns</b>. A miss costs an extra memory access for the page table.</li><li><b>Inverted page table</b>: one entry per physical frame rather than per virtual page. It saves memory but makes lookups slower (they're hashed).</li></ul>`},
{q:'14. Segmentation vs paging',a:`<ul><li>Segmentation divides memory into variable-sized <b>logical</b> units (code, stack, heap) with a base and a limit. It matches how programmers think and makes protection and sharing per segment easy, but it has external fragmentation.</li><li>Paging uses fixed-size <b>physical</b> blocks. There's no external fragmentation, and it's invisible to the programmer.</li><li>x86 historically combined the two: segments made of pages.</li></ul>`},
{q:'15. Virtual memory and what happens on a page fault',a:`<p>Virtual memory gives each process the illusion of a large private address space. Pages are loaded only when they're used (<b>demand paging</b>), and less-used pages wait on disk.</p><ol><li>The CPU accesses a page whose page table entry is marked invalid or not present, so the MMU raises a <b>page fault</b> trap.</li><li>The OS checks the access is legal. If it isn't, the process gets a segmentation fault.</li><li>Find a free frame. If there's none, run the page replacement algorithm, writing the victim to disk if it's dirty.</li><li>Read the page from disk into the frame. The process blocks during the I/O.</li><li>Update the page table, mark it valid, and restart the faulting instruction.</li></ol><p>Benefits: you can run programs larger than RAM, fit more processes into memory, use copy-on-write for fork, and memory-map files.</p>`},
{q:'16. Page replacement: FIFO, LRU and Optimal, worked',a:`<p>Reference string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1, with 3 frames:</p><ul><li><b>FIFO</b> (evict the oldest page): <b>15 faults</b>.</li><li><b>LRU</b> (evict the page used least recently): <b>12 faults</b>.</li><li><b>Optimal</b> (evict the page used furthest in the future): <b>9 faults</b>. This is the theoretical lower bound and can't be implemented, because it needs to know the future.</li></ul><p>LRU is costly to implement exactly, so real systems approximate it with a reference bit: the <b>clock / second-chance</b> algorithm.</p><p><b>Belady's anomaly</b>: with FIFO, more frames can mean <i>more</i> faults. For 1 2 3 4 1 2 5 1 2 3 4 5, 3 frames give 9 faults but 4 frames give 10. LRU and Optimal are <b>stack algorithms</b> and never show this.</p>`},
{q:'17. Thrashing and the working-set model',a:`<p>Thrashing happens when processes don't have enough frames for their active pages. They page-fault constantly, the CPU sits idle waiting for the disk, and the OS sees low CPU use and admits <i>more</i> processes, which makes it worse.</p><p>Fixes: the <b>working-set model</b> (give each process enough frames for the pages it used in the last Δ references, and suspend processes if the total exceeds memory) and <b>page-fault frequency</b> control (add frames when the fault rate is high, remove them when it's low).</p>`},
{q:'18. Disk scheduling: a worked example',a:`<p>Requests 98, 183, 37, 122, 14, 124, 65, 67, with the head at 53 and cylinders 0–199:</p><div class="scroll"><table><thead><tr><th>Algorithm</th><th>Total head movement</th></tr></thead><tbody>
<tr><td>FCFS</td><td class="n">640</td></tr><tr><td>SSTF (nearest request next)</td><td class="n">236</td></tr><tr><td>SCAN, moving towards 0 first (elevator)</td><td class="n">236</td></tr><tr><td>C-SCAN, moving up, jump back to 0 (jump counted)</td><td class="n">382</td></tr><tr><td>LOOK, moving up (turns at the last request)</td><td class="n">299</td></tr></tbody></table></div><p>SSTF can starve requests far from the head. SCAN and C-SCAN give a fairer, more uniform wait. On SSDs there's no seek time, so these algorithms matter much less.</p>`},
{q:'19. File systems: inodes, hard links vs soft links',a:`<ul><li>An <b>inode</b> stores file metadata (size, owner, permissions, timestamps) and pointers to the data blocks (direct, single, double and triple indirect). It does <b>not</b> store the file name: directory entries map names to inodes.</li><li>A <b>hard link</b> is another name for the same inode. Deleting one name leaves the data while the link count is &gt; 0. Hard links can't cross file systems or point to directories.</li><li>A <b>soft (symbolic) link</b> is a separate file that holds a path. It can cross file systems, and it breaks (dangles) if the target is deleted.</li><li>Allocation methods: contiguous, linked (FAT) and indexed (inodes).</li></ul>`},
{q:'20. User threads vs kernel threads; multithreading models',a:`<ul><li><b>User-level threads</b> are managed by a library. They're fast to create and switch, but if one blocks in a system call, the whole process blocks, and the kernel can't run them on several cores.</li><li><b>Kernel threads</b> are scheduled by the OS. They give true parallelism, at a higher cost.</li><li>Models: many-to-one, one-to-one (Linux and Windows, where each std::thread is a kernel thread) and many-to-many (Go goroutines are similar: M:N).</li><li>Concurrency means dealing with many things at once (interleaving). Parallelism means doing many things at the same instant (multiple cores).</li></ul>`},
{q:'21. Interrupts vs polling; DMA; spooling and buffering',a:`<ul><li><b>Polling</b>: the CPU repeatedly checks the device status, wasting cycles. <b>Interrupts</b>: the device signals the CPU, which runs an interrupt handler (ISR). Polling can still win for very fast devices.</li><li><b>DMA</b>: the device controller copies data straight into memory and interrupts only when the whole block is done, so the CPU isn't moving each byte.</li><li><b>Buffering</b> smooths out speed differences between producer and consumer. <b>Spooling</b> queues output for a slow device, like a print queue on disk.</li></ul>`},
{q:'22. What happens when you switch on a computer (boot process)?',a:`<ol><li>Firmware (BIOS or UEFI) runs the POST hardware checks.</li><li>It finds the boot device and loads the bootloader (GRUB) from the MBR or EFI partition.</li><li>The bootloader loads the kernel and the initramfs into memory.</li><li>The kernel initialises memory management, drivers and the scheduler, and mounts the root file system.</li><li>It starts init (systemd, PID 1), which starts the services and the login.</li></ol>`},
{q:'23. Locality of reference and caches',a:`<p><b>Temporal locality</b>: recently used data is likely to be used again. <b>Spatial locality</b>: nearby data is likely to be used soon. Caches (L1 about 1 ns, L2, L3, then RAM at about 100 ns) exploit both by loading whole cache lines (64 bytes). That's why iterating a 2D array row by row (row-major in C++) can be many times faster than column by column. It's a good point to make when discussing your own code's performance.</p>`}
];
