window.OUT = [
{c:'C++',q:'1. Base pointer vs object slicing',code:`#include <iostream>
using namespace std;
class A { public: virtual void f() { cout << "A"; } };
class B : public A { public: void f() override { cout << "B"; } };
int main() {
    A* p = new B(); p->f();
    A a = B();      a.f();
}`,a:`<p><b>Output: BA</b></p><ul><li><code>p->f()</code> vtable ke through B::f chalayega.</li><li><code>A a = B()</code> mein <b>object slicing</b> hoti hai: B ka extra part kat jata hai aur sirf A copy hota hai -> A::f!</li></ul>`},

{c:'C++',q:'2. Class ke private member ko access karna',code:`class A { int x; };
int main() { A a; cout << a.x; }`,a:`<p><b>Compile error:</b> <code>int A::x</code> private hai. Class members default private hote hain, struct members public. (<code>struct A</code> hota toh garbage print karta kyunki x uninitialised hai.)</p>`},

{c:'C++',q:'3. Base pointer se delete (Virtual destructor)',code:`class Base { public: Base(){cout<<"B ";} ~Base(){cout<<"~B ";} };
class Der : public Base { public: Der(){cout<<"D ";} ~Der(){cout<<"~D ";} };
int main() { Base* p = new Der(); delete p; }`,a:`<p><b>Typically prints: B D ~B</b> (formally undefined behaviour / memory leak!). ~Base virtual nahi hai isliye ~Der kabhi run nahi hota. Fix: <code>virtual ~Base()</code> -> tab B D ~D ~B aayega.</p>`},

{c:'C++',q:'4. Abstract class ka object banana',code:`class Shape { public: virtual double area() = 0; };
int main() { Shape s; }`,a:`<p><b>Compile error:</b> abstract class ka object nahi ban sakta. Pointer ya reference <code>Shape* s;</code> chalega.</p>`},

{c:'C++',q:'5. int aur float overload with 5.0',code:`void f(int x)   { cout << "int"; }
void f(float x) { cout << "float"; }
int main() { f(5.0); }`,a:`<p><b>Compile error: ambiguous call!</b> 5.0 ek <code>double</code> literal hai; double→int aur double→float dono same rank ki conversion hain. <code>f(5.0f)</code> float call karega.</p>`},

{c:'C++',q:'6. Partly initialised array',code:`int main() {
    int arr[5] = {1, 2, 3};
    cout << arr[3] << sizeof(arr) / sizeof(arr[0]);
}`,a:`<p><b>Output: 05</b>. Brace initialiser mein jo elements miss hon woh automatically 0 ho jaate hain.</p>`},

{c:'C++',q:'7. Static local variable',code:`void f() { static int c = 0; c++; cout << c; }
int main() { f(); f(); f(); }`,a:`<p><b>Output: 123</b>. Static local sirf pehli call pe initialize hota hai aur calls ke beech value yaad rakhta hai.</p>`},

{c:'C++',q:'8. Empty vector ki size() - 1',code:`vector<int> v; cout << v.size() - 1;`,a:`<p><b>Output: 18446744073709551615</b> (64-bit). <code>size()</code> unsigned <code>size_t</code> return karta hai, toh 0 − 1 wrap around ho jata hai! Hamesha <code>(int)v.size() - 1</code> likho.</p>`},

{c:'C++',q:'9. Null pointer dereference',code:`int* p = nullptr; cout << *p;`,a:`<p><b>Runtime error</b> (Segmentation fault). Compile bilkul sahi hota hai.</p>`},

{c:'C++',q:'10. Integer division aur char arithmetic',code:`float f = 5 / 2;
cout << f << " " << 'a' + 1 << " " << char('a' + 1);`,a:`<p><b>Output: 2 98 b</b>. 5/2 integer division (2) pehle hota hai, phir float banta hai. <code>'a' + 1</code> int mein promote hoke 98 deta hai.</p>`},

{c:'C++',q:'11. Constructor & Destructor order',code:`struct A { A(){cout<<"A";} ~A(){cout<<"a";} };
struct B { B(){cout<<"B";} ~B(){cout<<"b";} };
struct C : A { B b; C(){cout<<"C";} ~C(){cout<<"c";} };
int main() { C c; }`,a:`<p><b>Output: ABCcba</b>. Construction order: Base → Members (declaration order) → Body. Destruction bilkul reverse.</p>`},

{c:'C++',q:'12. Copy constructor kab call hota hai?',code:`struct X { X(){cout<<"D";} X(const X&){cout<<"C";} };
void f(X x) {}
int main() { X a; f(a); X b = a; }`,a:`<p><b>Output: DCC</b>. <code>X a</code> -> Default. <code>f(a)</code> by value -> Copy. <code>X b = a</code> copy-initialisation hai (assignment nahi!) -> Copy.</p>`},

{c:'C++',q:'13. Sirf return type alag ho toh overloading?',code:`int f() { return 1; }
double f() { return 2.0; }
int main() { return f(); }`,a:`<p><b>Compile error:</b> Sirf return type ke basis pe function overload nahi ho sakta.</p>`},

{c:'C++',q:'14. const member function mein modification',code:`struct Counter { int n = 0; void inc() const { n++; } };
int main() { Counter c; c.inc(); }`,a:`<p><b>Compile error:</b> const member function ke andar <code>this</code> const pointer hota hai. <code>mutable int n</code> lagane pe allowed hoga.</p>`},

{c:'C++',q:'15. Uninitialised reference',code:`int main() { int& r; return 0; }`,a:`<p><b>Compile error:</b> Reference ko banate waqt hi initialize karna zaroori hai aur re-seat nahi ho sakta.</p>`},

{c:'C++',q:'16. Struct padding / sizeof',code:`struct S { char c; int i; char d; };
struct T { int i; char c; char d; };
int main() { cout << sizeof(S) << " " << sizeof(T); }`,a:`<p><b>Output: 12 8</b>. Alignment padding! Members ko largest-to-smallest rakhne se memory bachti hai.</p>`},

{c:'C++',q:'17. Pointer increment precedence (C++17)',code:`int a[] = {10, 20, 30}; int* p = a;
cout << *p++ << " " << *p << " " << ++*p;`,a:`<p><b>Output: 10 20 21</b> (C++17 left-to-right guarantee for <code>&lt;&lt;</code>). <code>*p++</code> pointer badhata hai (10), <code>*p</code> 20 deta hai, <code>++*p</code> value badha ke 21 karta hai.</p>`},

{c:'C++',q:'18. Unsigned zero decrement',code:`unsigned int u = 0; u--; cout << u;`,a:`<p><b>Output: 4294967295</b> (2³² - 1). Unsigned wrap-around well-defined hai; signed overflow undefined behaviour hai.</p>`},

{c:'C++',q:'19. sizeof vs strlen',code:`char s[] = "hello"; const char* p = "hello";
cout << sizeof(s) << strlen(s) << " " << sizeof(p);`,a:`<p><b>Output: 65 8</b> (64-bit). <code>sizeof(s)</code> null byte '\\0' ginta hai (6), <code>strlen</code> nahi (5), <code>sizeof(p)</code> pointer ka size hai (8).</p>`},

{c:'C++',q:'20. Constructor ke andar virtual call',code:`struct Base { Base(){ hello(); } virtual void hello(){ cout << "Base"; } };
struct Der : Base { void hello() override { cout << "Der"; } };
int main() { Der d; }`,a:`<p><b>Output: Base</b>. Jab Base constructor chal raha hota hai, tab Der abhi bana hi nahi hai — vptr Base ki vtable pe point karta hai!</p>`},

{c:'C++',q:'21. Virtual function pe default arguments',code:`struct A { virtual void f(int x = 1) { cout << "A" << x; } };
struct B : A { void f(int x = 2) override { cout << "B" << x; } };
int main() { A* p = new B; p->f(); }`,a:`<p><b>Output: B1</b>. Function runtime pe select hota hai (B::f), par default argument compile-time pe static type <code>A*</code> se aata hai (1)!</p>`},

{c:'C++',q:'22. Static data member bina definition',code:`struct S { static int count; };
int main() { cout << S::count; }`,a:`<p><b>Linker error:</b> undefined reference to S::count. Class ke bahar <code>int S::count = 0;</code> define karna zaroori hai (ya C++17 <code>inline static</code>).</p>`},

{c:'C++',q:'23. Variable shadowing & scope resolution',code:`int x = 10;
int main() { int x = 20; { int x = 30; cout << x; } cout << x << ::x; }`,a:`<p><b>Output: 302010</b>. Innermost scope jeet-ta hai; <code>::x</code> global x ko refer karta hai.</p>`},

{c:'C++',q:'24. Switch fall-through',code:`int x = 2;
switch (x) { case 1: cout<<"1"; case 2: cout<<"2"; case 3: cout<<"3"; break; default: cout<<"d"; }`,a:`<p><b>Output: 23</b>. Case 2 pe jump karke break na hone se case 3 mein fall-through ho gaya.</p>`},

{c:'C++',q:'25. vector::at out of bounds',code:`vector<int> v = {1, 2, 3}; cout << v.at(5);`,a:`<p><b>Runtime error:</b> <code>std::out_of_range</code> throw hota hai (uncaught -> terminate). <code>v[5]</code> bounds check nahi karta (UB).</p>`},

{c:'C++',q:'26. Pass by value vs reference',code:`void swap1(int a, int b) { int t=a; a=b; b=t; }
void swap2(int& a, int& b) { int t=a; a=b; b=t; }
int main() { int x=1,y=2; swap1(x,y); cout<<x<<y; swap2(x,y); cout<<x<<y; }`,a:`<p><b>Output: 1221</b>. swap1 copies swap karta hai, swap2 actual variables.</p>`},

{c:'C++',q:'27. Bitwise operators',code:`cout << (5 & 3) << (5 | 3) << (5 ^ 3) << (1 << 3) << (-8 >> 1);`,a:`<p><b>Output: 1768-4</b>. 5(101) &amp; 3(011)=1, |=7, ^=6, 1&lt;&lt;3=8, -8&gt;&gt;1=-4.</p>`},

{c:'C++',q:'28. Signed vs unsigned comparison trap',code:`if (-1 < 0u) cout << "yes"; else cout << "no";`,a:`<p><b>Output: no</b>! Signed <code>-1</code> unsigned mein convert hoke <code>4294967295</code> ban jata hai, jo 0 se chhota nahi hai.</p>`},

{c:'C++',q:'29. Infinite recursion',code:`int f(int n) { return f(n + 1); }
int main() { return f(0); }`,a:`<p><b>Runtime error</b> (Stack overflow / segfault; ya -O2 pe infinite tail loop).</p>`},

{c:'Java',q:'30. Java String == vs equals()',code:`String a = "hi", b = "hi", c = new String("hi");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`,a:`<p><b>Output: true false true</b>. Literals String Pool mein share hote hain; <code>new String</code> naya heap object banata hai.</p>`},

{c:'Java',q:'31. Post & pre-increment in Java',code:`int x = 10; System.out.println(x++ + ++x);`,a:`<p><b>Output: 22</b> (10 + 12). Java left-to-right evaluate karta hai. (C++ mein <code>i++ + ++i</code> UB hai!)</p>`},

{c:'Java',q:'32. Static method hiding in Java',code:`class A { static void f() { System.out.print("A"); } }
class B extends A { static void f() { System.out.print("B"); } }
A obj = new B(); obj.f();`,a:`<p><b>Output: A</b>. Static methods override nahi, <b>hide</b> hote hain — reference type (A) decide karta hai.</p>`},

{c:'Java',q:'33. Java Integer caching (-128 to 127)',code:`Integer a = 127, b = 127, c = 128, d = 128;
System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));`,a:`<p><b>Output: true false true</b>. Autoboxing -128..127 cache karti hai, 128 pe naye objects bante hain.</p>`},

{c:'Java',q:'34. try + return + finally',code:`static int f() { try { return 1; } finally { System.out.print("F"); } }
System.out.print(f());`,a:`<p><b>Output: F1</b>. Return karne se pehle <code>finally</code> pakka chalta hai.</p>`},

{c:'Java',q:'35. Null overload resolution in Java',code:`static void f(Object o) { System.out.print("Object"); }
static void f(String s) { System.out.print("String"); }
f(null);`,a:`<p><b>Output: String</b>. Most specific subclass jeet-ti hai. Agar ek aur sibling overload <code>f(Integer)</code> hoti toh compile error aata.</p>`},

{c:'Java',q:'36. Java char += vs + 1',code:`char c = 'a'; c += 1; c = c + 1;`,a:`<p><b>Compile error on line <code>c = c + 1</code>:</b> <code>c + 1</code> int ban jata hai. Compound operator <code>+=</code> mein implicit cast hota hai.</p>`},

{c:'Java',q:'37. Divide by zero: float vs int',code:`System.out.println(5.0 / 0); System.out.println(5 / 0);`,a:`<p>First line: <b>Infinity</b>. Second line: <b>Runtime ArithmeticException: / by zero</b>.</p>`},

{c:'Java',q:'38. Missing return path in Java',code:`static int f(int x) { if (x > 0) return 1; }`,a:`<p><b>Compile error:</b> missing return statement.</p>`},

{c:'Python',q:'39. Mutable default argument',code:`def f(x, l=[]): l.append(x); return l
print(f(1), f(2))`,a:`<p><b>Output: [1, 2] [1, 2]</b>. Default list function definition ke time sirf EK baar banti hai aur har call mein share hoti hai!</p>`},

{c:'Python',q:'40. List aliasing += vs +',code:`a = [1, 2, 3]; b = a; b += [4]; print(a, a is b)`,a:`<p><b>Output: [1, 2, 3, 4] True</b>. List pe <code>+=</code> in-place modify karta hai.</p>`},

{c:'Python',q:'41. Nested list multiplication',code:`a = [[0] * 3] * 3; a[0][0] = 1; print(a)`,a:`<p><b>Output: [[1,0,0],[1,0,0],[1,0,0]]</b>. Teeno rows same inner list reference kar rahi hain.</p>`},

{c:'Python',q:'42. Floor division & float precision',code:`print(5 / 2, 5 // 2, -7 // 2, -7 % 2, 0.1 + 0.2 == 0.3)`,a:`<p><b>Output: 2.5 2 -4 1 False</b>. Python <code>//</code> minus infinity ki taraf floor karta hai (-3.5 -> -4).</p>`},

{c:'Python',q:'43. Lambdas in a loop (late binding)',code:`fs = [lambda: i for i in range(3)]
print([f() for f in fs])`,a:`<p><b>Output: [2, 2, 2]</b>. Lambda loop variable <code>i</code> capture karta hai, uski value nahi.</p>`},

{c:'C++',pdf:1,q:'44. Friend function access & private member trap',code:`class Box {
    int w = 10;
    friend void show(Box& b);
};
class Sub : public Box {};
void show(Box& b) { cout << b.w << " "; }
int main() { Box b; Sub s; show(b); show(s); }`,a:`<p><b>Output: 10 10</b> (yahan sahi chalega kyunki <code>Sub</code> mein <code>w</code> Box ka part hai). <b>Par agar Sub ka apna private member <code>int h;</code> hota aur show() <code>s.h</code> access karta toh COMPILE ERROR aata</b> — kyunki <b>friendship inherit nahi hoti!</b></p>`},

{c:'C++',pdf:1,q:'45. Diamond problem without virtual inheritance',code:`struct A { int x = 5; };
struct B : A {};
struct C : A {};
struct D : B, C {};
int main() { D d; cout << d.x; }`,a:`<p><b>Compile error:</b> request for member <code>x</code> is ambiguous! D ke paas A ke do copies hain. Fix: <code>struct B : virtual A</code> aur <code>struct C : virtual A</code> (ya <code>d.B::x</code>).</p>`},

{c:'C++',q:'46. Function hiding (Non-virtual overload)',code:`struct Base { void f(int x) { cout << "int"; } };
struct Der : Base { void f(double x) { cout << "dbl"; } };
int main() { Der d; d.f(5); }`,a:`<p><b>Output: dbl</b>! Derived class ka <code>f(double)</code> Base ke saare <code>f</code> overloads ko <b>hide</b> kar deta hai! Base ka version lane ke liye <code>using Base::f;</code> likhna padta hai.</p>`},

{c:'C++',q:'47. const int* vs int* const',code:`int a = 10, b = 20;
const int* p = &a;
int* const q = &a;
*p = 30;  // line 1
q = &b;   // line 2`,a:`<p><b>Compile error on BOTH lines!</b> <code>const int* p</code> (pointer to const): value change nahi kar sakte (<code>p = &amp;b</code> allowed hai). <code>int* const q</code> (const pointer): address change nahi kar sakte (<code>*q = 30</code> allowed hai). Read right-to-left!</p>`},

{c:'C++',pdf:1,q:'48. sizeof empty class vs class with virtual function',code:`struct Empty {};
struct Virt { virtual void f() {} };
int main() { cout << sizeof(Empty) << " " << sizeof(Virt); }`,a:`<p><b>Output: 1 8</b> (64-bit). Empty class ka size 1 byte hota hai taaki do objects ke alag addresses hon. Virtual function aate hi compiler ek hidden <b>vptr</b> (8 bytes) add kar deta hai.</p>`},

{c:'C++',q:'49. Returning reference to a local variable',code:`int& bad() { int x = 42; return x; }
int main() { int& r = bad(); cout << r; }`,a:`<p><b>Undefined behaviour (Warning + garbage/crash)!</b> <code>x</code> stack pe tha jo function return hote hi destroy ho gaya; <code>r</code> ek <b>dangling reference</b> hai.</p>`},

{c:'C++',q:'50. Pure virtual function WITH a body + pure virtual destructor',code:`struct A {
    virtual ~A() = 0;
};
A::~A() { cout << "~A "; }
struct B : A { ~B() { cout << "~B "; } };
int main() { A* p = new B(); delete p; }`,a:`<p><b>Output: ~B ~A</b>! Pure virtual destructor ko <b>body dena zaroori hai</b> (warna linker error!), kyunki derived destructor automatically base destructor ko call karta hai.</p>`},

{c:'C++',q:'51. Static function accessing non-static member',code:`struct S {
    int x = 5;
    static void show() { cout << x; }
};`,a:`<p><b>Compile error:</b> invalid use of member <code>S::x</code> in static member function. Static functions ke paas <code>this</code> pointer nahi hota!</p>`},

{c:'C++',q:'52. Array decay inside function parameter',code:`void f(int a[]) { cout << sizeof(a); }
int main() { int arr[10]; cout << sizeof(arr) << " "; f(arr); }`,a:`<p><b>Output: 40 8</b> (64-bit). Main mein <code>arr</code> ek array hai (10 × 4 = 40), par function parameter mein woh pointer <code>int* a</code> mein decay ho jata hai (8 bytes)!</p>`},

{c:'C++',q:'53. NULL (0) vs nullptr overload ambiguity',code:`void g(int x) { cout << "int"; }
void g(int* p) { cout << "ptr"; }
int main() { g(NULL); g(nullptr); }`,a:`<p><b>Compile error on <code>g(NULL)</code></b> (ambiguous: NULL = 0/0L can convert to int or pointer). <code>g(nullptr)</code> cleanly prints <b>ptr</b> (nullptr ka type <code>std::nullptr_t</code> hai).</p>`},

{c:'C++',q:'54. Catching exception by value vs const reference',code:`struct E { virtual const char* what() const { return "E"; } };
struct SubE : E { const char* what() const override { return "SubE"; } };
int main() {
    try { throw SubE(); }
    catch (E e) { cout << e.what(); }
}`,a:`<p><b>Output: E</b>! Catch by value se <b>object slicing</b> hoti hai. Hamesha <code>catch (const E&amp; e)</code> likho taaki <code>SubE</code> print ho aur copy na bane.</p>`},

{c:'C++',q:'55. Default private inheritance trap',code:`class Base { public: int x = 7; };
class Der : Base {};
int main() { Der d; cout << d.x; }`,a:`<p><b>Compile error:</b> <code>class Der : Base</code> default mein <b>private inheritance</b> karta hai! Toh <code>x</code> Der mein private ban gaya. Fix: <code>class Der : public Base</code> (ya <code>struct</code>).</p>`},

{c:'C++',q:'56. Macro double evaluation & operator precedence',code:`#define SQ(x) x * x
int main() { int i = 3; cout << SQ(1 + 2) << " " << SQ(i++); }`,a:`<p><b>Typically: 5</b> (1 + 2*1 + 2 = 5!) aur second part <code>i++ * i++</code> (<b>Undefined behaviour</b>, ~9 or 12). Isliye macros ki jagah <code>inline</code> functions ya templates use karo!</p>`},

{c:'C++',q:'57. std::move on string',code:`string a = "Oracle", b = move(a);
cout << b << " " << a.size();`,a:`<p><code>b</code> guarantees <b>"Oracle"</b>. <code>a</code> valid-but-unspecified state mein hota hai (typically empty size 0, par rely nahi karna chahiye — <code>move</code> ke baad sirf reassign ya destroy karo).</p>`},

{c:'C++',q:'58. Short-circuiting side effect',code:`int a = 0, b = 1;
if (a && ++b) cout << "T";
cout << a << b;`,a:`<p><b>Output: 01</b>. Kyunki <code>a</code> false (0) hai, <code>&&</code> right side <code>++b</code> ko evaluate hi nahi karta! (<code>||</code> mein left true ho toh right skip hota hai.)</p>`}
];
