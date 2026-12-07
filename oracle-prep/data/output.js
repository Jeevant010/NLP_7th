window.OUT = [
{c:'C++',q:'1. A pointer and an object of the same hierarchy',code:`#include <iostream>
using namespace std;
class A { public: virtual void f() { cout << "A"; } };
class B : public A { public: void f() override { cout << "B"; } };
int main() {
    A* p = new B(); p->f();
    A a = B();      a.f();
}`,a:`<p><b>Output: BA</b></p><ul><li>p→f() goes through the <b>vtable</b>. The object really is a B, so B::f runs.</li><li><code>A a = B()</code> copies only the A part. This is <b>object slicing</b>: a is a plain A, so A::f runs. Polymorphism needs a pointer or a reference.</li></ul>`},
{c:'C++',q:'2. Accessing a member of a class',code:`#include <iostream>
using namespace std;
class A { int x; };
int main() { A a; cout << a.x; }`,a:`<p><b>Compile error</b>: 'int A::x' is private.</p><p>Class members are <b>private by default</b> and struct members are public. With <code>struct A</code> it would compile but print garbage, because x is uninitialised.</p>`},
{c:'C++',q:'3. Deleting through a base pointer',code:`#include <iostream>
using namespace std;
class Base { public: Base(){cout<<"B ";} ~Base(){cout<<"~B ";} };
class Der : public Base { public: Der(){cout<<"D ";} ~Der(){cout<<"~D ";} };
int main() { Base* p = new Der(); delete p; }`,a:`<p><b>Typically prints: B D ~B</b>. Formally it's undefined behaviour.</p><ul><li>Construction runs base first, then derived.</li><li>~Base isn't <b>virtual</b>, so <code>delete p</code> only calls ~Base. ~Der never runs, which leaks anything Der owns.</li><li>Fix: <code>virtual ~Base()</code>. Then it prints B D ~D ~B.</li></ul>`},
{c:'C++',q:'4. Creating an object of a class',code:`class Shape { public: virtual double area() = 0; };
int main() { Shape s; }`,a:`<p><b>Compile error</b>: you can't declare a variable of abstract type Shape.</p><p>A class with a pure virtual function (<code>= 0</code>) is abstract. Pointers and references to it are fine: <code>Shape* s;</code></p>`},
{c:'C++',q:'5. Overloading int and float',code:`#include <iostream>
using namespace std;
void f(int x)   { cout << "int"; }
void f(float x) { cout << "float"; }
int main() { f(5.0); }`,a:`<p><b>Compile error: ambiguous call.</b></p><p>5.0 is a <b>double</b>. Converting double→int and double→float are both standard conversions of the same rank, so neither wins. <code>f(5.0f)</code> prints float and <code>f(5)</code> prints int.</p>`},
{c:'C++',q:'6. Partly initialised array',code:`#include <iostream>
using namespace std;
int main() {
    int arr[5] = {1, 2, 3};
    cout << arr[3] << sizeof(arr) / sizeof(arr[0]);
}`,a:`<p><b>Output: 05</b>. Elements not listed in a brace initialiser are <b>zero-initialised</b>, so arr[3] is 0, and the array has 5 elements. (A local <code>int arr[5];</code> with no initialiser holds garbage.)</p>`},
{c:'C++',q:'7. A static local variable',code:`#include <iostream>
using namespace std;
void f() { static int c = 0; c++; cout << c; }
int main() { f(); f(); f(); }`,a:`<p><b>Output: 123</b>. A static local is initialised <b>once</b>, on the first call, and keeps its value between calls. It lives in the data segment, not on the stack.</p>`},
{c:'C++',q:'8. Size of an empty vector minus one',code:`#include <iostream>
#include <vector>
using namespace std;
int main() { vector<int> v; cout << v.size() - 1; }`,a:`<p><b>Output: 18446744073709551615</b> on 64-bit.</p><p>size() returns <code>size_t</code>, which is unsigned. 0 − 1 wraps to 2⁶⁴ − 1. This is why <code>for (int i = 0; i &lt; v.size() - 1; i++)</code> misbehaves on an empty vector. Cast first: <code>(int)v.size() - 1</code>.</p>`},
{c:'C++',q:'9. Dereferencing a pointer',code:`#include <iostream>
using namespace std;
int main() { int* p = nullptr; cout << *p; }`,a:`<p><b>Runtime error</b> (segmentation fault). Dereferencing a null pointer is undefined behaviour, and on most systems it crashes. It compiles fine.</p>`},
{c:'C++',q:'10. Integer division, char arithmetic',code:`#include <iostream>
using namespace std;
int main() {
    float f = 5 / 2;
    cout << f << " " << 'a' + 1 << " " << char('a' + 1);
}`,a:`<p><b>Output: 2 98 b</b></p><ul><li>5/2 is <b>integer division</b> (2), done before the result is converted to float. Write 5.0/2 to get 2.5.</li><li>'a' + 1: the char is promoted to int, giving 97 + 1 = 98.</li><li>char(98) is 'b'.</li></ul>`},
{c:'C++',q:'11. Order of constructors, members and destructors',code:`#include <iostream>
using namespace std;
struct A { A(){cout<<"A";} ~A(){cout<<"a";} };
struct B { B(){cout<<"B";} ~B(){cout<<"b";} };
struct C : A { B b; C(){cout<<"C";} ~C(){cout<<"c";} };
int main() { C c; }`,a:`<p><b>Output: ABCcba</b></p><p>Construction order: <b>base classes → members (in declaration order) → constructor body</b>. Destruction runs in exactly the reverse order.</p>`},
{c:'C++',q:'12. When is the copy constructor called?',code:`#include <iostream>
using namespace std;
struct X { X(){cout<<"D";} X(const X&){cout<<"C";} };
void f(X x) {}
int main() { X a; f(a); X b = a; }`,a:`<p><b>Output: DCC</b></p><ul><li><code>X a;</code> calls the default constructor: D.</li><li>Passing by <b>value</b> copies the argument: C.</li><li><code>X b = a;</code> is copy-<i>initialisation</i>, not assignment, so it calls the copy constructor: C.</li></ul><p>Passing by <code>const X&amp;</code> would avoid the copy.</p>`},
{c:'C++',q:'13. Two functions differing only in return type',code:`int f() { return 1; }
double f() { return 2.0; }
int main() { return f(); }`,a:`<p><b>Compile error</b>: functions that differ only in their return type can't be overloaded. Overload resolution uses the <b>parameter list</b> (and const qualification for member functions), never the return type.</p>`},
{c:'C++',q:'14. A const member function',code:`struct Counter {
    int n = 0;
    void inc() const { n++; }
};
int main() { Counter c; c.inc(); }`,a:`<p><b>Compile error</b>: you can't modify a member inside a const function. In a const member function, <code>this</code> is a pointer to const. Declaring the member <code>mutable int n</code> would allow it. That's used for caches and mutexes.</p>`},
{c:'C++',q:'15. A reference variable',code:`int main() {
    int& r;
    return 0;
}`,a:`<p><b>Compile error</b>: 'r' declared as a reference but not initialised. A reference must be bound when it's created and can't be re-seated. This is one of the main differences from a pointer.</p>`},
{c:'C++',q:'16. Size of a struct',code:`#include <iostream>
using namespace std;
struct S { char c; int i; char d; };
struct T { int i; char c; char d; };
int main() { cout << sizeof(S) << " " << sizeof(T); }`,a:`<p><b>Output: 12 8</b> on typical 32-bit and 64-bit compilers.</p><p>An int must be 4-byte aligned. S needs c + 3 bytes of padding + i + d + 3 bytes of tail padding = 12. T needs i + c + d + 2 bytes of padding = 8. <b>Ordering members from largest to smallest reduces padding.</b></p>`},
{c:'C++',q:'17. Pointer increments (C++17)',code:`#include <iostream>
using namespace std;
int main() {
    int a[] = {10, 20, 30};
    int* p = a;
    cout << *p++ << " " << *p << " " << ++*p;
}`,a:`<p><b>Output: 10 20 21</b> (C++17 guarantees left-to-right evaluation for <code>&lt;&lt;</code>).</p><ul><li><code>*p++</code> is <code>*(p++)</code>: it gives 10 and then p moves to a[1].</li><li><code>*p</code> is 20.</li><li><code>++*p</code> is <code>++(*p)</code>: a[1] becomes 21.</li></ul>`},
{c:'C++',q:'18. Decrementing an unsigned zero',code:`#include <iostream>
using namespace std;
int main() { unsigned int u = 0; u--; cout << u; }`,a:`<p><b>Output: 4294967295</b>. Unsigned arithmetic is defined to wrap around modulo 2³². <i>Signed</i> overflow (INT_MAX + 1), by contrast, is <b>undefined behaviour</b>.</p>`},
{c:'C++',q:'19. sizeof vs strlen',code:`#include <iostream>
#include <cstring>
using namespace std;
int main() {
    char s[] = "hello";
    const char* p = "hello";
    cout << sizeof(s) << strlen(s) << " " << sizeof(p);
}`,a:`<p><b>Output: 65 8</b> (on 64-bit).</p><p>sizeof(s) includes the terminating '\\0', so it's 6. strlen stops before it, so it's 5. sizeof(p) is the size of a <b>pointer</b> (8 on 64-bit), not the string.</p>`},
{c:'C++',q:'20. Calling a virtual function from a constructor',code:`#include <iostream>
using namespace std;
struct Base { Base(){ hello(); } virtual void hello(){ cout << "Base"; } };
struct Der : Base { void hello() override { cout << "Der"; } };
int main() { Der d; }`,a:`<p><b>Output: Base</b>. While Base's constructor runs, the Der part doesn't exist yet. The object's dynamic type is Base, and the vptr points to Base's vtable. <b>Virtual calls in constructors and destructors don't dispatch to derived classes.</b></p>`},
{c:'C++',q:'21. Default arguments on virtual functions',code:`#include <iostream>
using namespace std;
struct A { virtual void f(int x = 1) { cout << "A" << x; } };
struct B : A { void f(int x = 2) override { cout << "B" << x; } };
int main() { A* p = new B; p->f(); }`,a:`<p><b>Output: B1</b>. The <b>function</b> is chosen at run time (B::f), but the <b>default argument</b> is filled in at compile time from the static type A*. So x = 1. Never give overriding functions different default arguments.</p>`},
{c:'C++',q:'22. A static data member',code:`#include <iostream>
using namespace std;
struct S { static int count; };
int main() { cout << S::count; }`,a:`<p><b>Linker error</b>: undefined reference to S::count. The class only <i>declares</i> the static member. It must be <b>defined</b> once outside the class: <code>int S::count = 0;</code>. In C++17 you can also write <code>inline static int count = 0;</code> inside the class.</p>`},
{c:'C++',q:'23. Variable shadowing',code:`#include <iostream>
using namespace std;
int x = 10;
int main() {
    int x = 20;
    { int x = 30; cout << x; }
    cout << x << ::x;
}`,a:`<p><b>Output: 302010</b>. The innermost scope wins. <code>::x</code> refers to the global x.</p>`},
{c:'C++',q:'24. A switch without breaks',code:`#include <iostream>
using namespace std;
int main() {
    int x = 2;
    switch (x) {
        case 1: cout << "1";
        case 2: cout << "2";
        case 3: cout << "3"; break;
        default: cout << "d";
    }
}`,a:`<p><b>Output: 23</b>. It jumps to case 2, then <b>falls through</b> into case 3 until the break.</p>`},
{c:'C++',q:'25. vector::at with a bad index',code:`#include <iostream>
#include <vector>
using namespace std;
int main() { vector<int> v = {1, 2, 3}; cout << v.at(5); }`,a:`<p><b>Runtime error</b>: it throws <code>std::out_of_range</code>, and since nothing catches it, terminate is called. <code>v[5]</code> doesn't check bounds: it's undefined behaviour and might print garbage silently.</p>`},
{c:'C++',q:'26. Swapping by value and by reference',code:`#include <iostream>
using namespace std;
void swap1(int a, int b)   { int t = a; a = b; b = t; }
void swap2(int& a, int& b) { int t = a; a = b; b = t; }
int main() { int x = 1, y = 2; swap1(x, y); cout << x << y; swap2(x, y); cout << x << y; }`,a:`<p><b>Output: 1221</b>. swap1 swaps <b>copies</b>, so x and y are unchanged. swap2 takes references, so the originals swap.</p>`},
{c:'C++',q:'27. Bitwise operators',code:`#include <iostream>
using namespace std;
int main() { cout << (5 & 3) << (5 | 3) << (5 ^ 3) << (1 << 3) << (-8 >> 1); }`,a:`<p><b>Output: 1768-4</b>. 5 = 101 and 3 = 011, so AND = 001 = 1, OR = 111 = 7, XOR = 110 = 6. 1&lt;&lt;3 = 8. Right-shifting a negative number is an arithmetic shift on every common compiler (and guaranteed since C++20), so −8 &gt;&gt; 1 = −4.</p>`},
{c:'C++',q:'28. Comparing a negative int with an unsigned',code:`#include <iostream>
using namespace std;
int main() { if (-1 < 0u) cout << "yes"; else cout << "no"; }`,a:`<p><b>Output: no</b>. When int and unsigned int are mixed, the int is converted to unsigned. −1 becomes 4294967295, which isn't less than 0. Compilers warn about this signed/unsigned comparison.</p>`},
{c:'C++',q:'29. Recursion with no base case',code:`int f(int n) { return f(n + 1); }
int main() { return f(0); }`,a:`<p><b>Runtime error</b>: a stack overflow, usually a segmentation fault. (With optimisations a compiler may turn the tail call into a loop that runs forever. Either way it never prints a value.)</p>`},
{c:'Java',q:'30. String comparison',code:`String a = "hi", b = "hi", c = new String("hi");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`,a:`<p><b>Output: true false true</b>. Literals are interned in the <b>string pool</b>, so a and b are the same object. <code>new String</code> always creates a new object. == compares references and equals() compares content.</p>`},
{c:'Java',q:'31. Post- and pre-increment',code:`int x = 10;
System.out.println(x++ + ++x);`,a:`<p><b>Output: 22</b>. Java evaluates strictly left to right: x++ gives 10 (x becomes 11), then ++x makes x 12 and gives 12. 10 + 12 = 22. (The C++ equivalent <code>i = i++ + ++i</code> is undefined behaviour.)</p>`},
{c:'Java',q:'32. Static methods and inheritance',code:`class A { static void f() { System.out.print("A"); } }
class B extends A { static void f() { System.out.print("B"); } }
// in main:
A obj = new B(); obj.f();`,a:`<p><b>Output: A</b>. Static methods are <b>hidden, not overridden</b>. The call is bound at compile time to the reference type, A. Instance methods would print B.</p>`},
{c:'Java',q:'33. Integer caching',code:`Integer a = 127, b = 127, c = 128, d = 128;
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));`,a:`<p><b>Output: true false true</b>. Autoboxing caches Integer objects from −128 to 127, so 127 is reused but 128 creates new objects. == on Integer objects compares references. Always use equals().</p>`},
{c:'Java',q:'34. try with finally',code:`static int f() {
    try { return 1; }
    finally { System.out.print("F"); }
}
// in main:
System.out.print(f());`,a:`<p><b>Output: F1</b>. finally runs before the method actually returns, so F prints first, then main prints 1. (A return inside finally would override the try's return, which is bad practice.)</p>`},
{c:'Java',q:'35. Overloading with a null argument',code:`static void f(Object o) { System.out.print("Object"); }
static void f(String s) { System.out.print("String"); }
// in main:
f(null);`,a:`<p><b>Output: String</b>. null fits both, so Java picks the <b>most specific</b> type, and String is a subclass of Object. Adding <code>f(Integer i)</code> would make the call ambiguous, which is a compile error.</p>`},
{c:'Java',q:'36. char arithmetic',code:`char c = 'a';
c += 1;          // line 1
c = c + 1;       // line 2
System.out.println(c);`,a:`<p><b>Compile error on line 2</b>: possible lossy conversion from int to char. <code>c + 1</code> is an int. Compound assignment (<code>+=</code>) includes an implicit cast, so line 1 compiles fine.</p>`},
{c:'Java',q:'37. Dividing by zero',code:`System.out.println(5.0 / 0);
System.out.println(5 / 0);`,a:`<p>The first line prints <b>Infinity</b> (IEEE floating point). The second throws <b>ArithmeticException: / by zero</b> at runtime (integer division).</p>`},
{c:'Java',q:'38. A method with a missing return',code:`static int f(int x) {
    if (x > 0) return 1;
}`,a:`<p><b>Compile error: missing return statement</b>. Java requires every path to return a value.</p>`},
{c:'Python',q:'39. A mutable default argument',code:`def f(x, l=[]):
    l.append(x)
    return l
print(f(1), f(2))`,a:`<p><b>Output: [1, 2] [1, 2]</b>. The default list is created <b>once</b>, when the function is defined, and shared between calls. Both calls return the same object, and print runs after both have finished. Fix it with <code>l=None</code> and then <code>if l is None: l = []</code>.</p>`},
{c:'Python',q:'40. List aliasing',code:`a = [1, 2, 3]
b = a
b += [4]
print(a, a is b)`,a:`<p><b>Output: [1, 2, 3, 4] True</b>. <code>b = a</code> copies the reference. += on a list extends it <b>in place</b>. (<code>b = b + [4]</code> would create a new list and leave a alone.)</p>`},
{c:'Python',q:'41. Multiplying a nested list',code:`a = [[0] * 3] * 3
a[0][0] = 1
print(a)`,a:`<p><b>Output: [[1, 0, 0], [1, 0, 0], [1, 0, 0]]</b>. The outer * 3 copies the <b>reference</b> to the same inner list three times. Use <code>[[0]*3 for _ in range(3)]</code> instead.</p>`},
{c:'Python',q:'42. Division operators',code:`print(5 / 2, 5 // 2, -7 // 2, -7 % 2, 0.1 + 0.2 == 0.3)`,a:`<p><b>Output: 2.5 2 -4 1 False</b>. // is <b>floor</b> division, rounding towards −∞ (C++ truncates towards 0 and would give −3). Python's % takes the sign of the divisor. Floating point can't represent 0.1 exactly, so compare with <code>math.isclose</code>.</p>`},
{c:'Python',q:'43. Lambdas in a loop',code:`fs = [lambda: i for i in range(3)]
print([f() for f in fs])`,a:`<p><b>Output: [2, 2, 2]</b>. Closures capture the <b>variable</b>, not its value at the time (late binding). Once the loop ends, i is 2. Fix it with <code>lambda i=i: i</code>.</p>`}
];
