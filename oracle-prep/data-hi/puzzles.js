window.APT = [
{t:'Time, Speed, Distance (TSD)',h:`<ul>
<li>km/h → m/s: <b>× 5/18</b>. m/s → km/h: <b>× 18/5</b>.</li>
<li>Equal distance pe average speed (x aur y): <b>2xy / (x + y)</b> (harmonic mean!). Equal time pe: (x + y)/2.</li>
<li>Relative speed: same direction = <b>x − y</b>, opposite direction = <b>x + y</b>.</li>
<li>Train pole cross kare: L/s. Platform P cross kare: (L+P)/s. Do trains: (L₁+L₂)/relative speed.</li>
<li>Boats: downstream D = u+v, upstream U = u−v → boat speed u = (D+U)/2, stream v = (D−U)/2.</li>
<li>Circular track length C: pehli meeting C / relative speed. Start pe dono saath = LCM(lap1, lap2).</li>
<li>Meeting ke baad A aur B ko t₁ aur t₂ time lage: <b>S_A / S_B = √(t₂ / t₁)</b>.</li></ul>`},
{t:'Time & Work, Pipes',h:`<ul>
<li>A a din mein kare toh 1 din ka kaam = 1/a. Dono milke = <b>ab / (a + b)</b> days.</li>
<li>Chain rule: <b>M₁D₁H₁ / W₁ = M₂D₂H₂ / W₂</b>.</li>
<li>Leak / empty pipe = <b>negative</b> rate: 6h fill + 12h empty → 1/6 − 1/12 = 1/12 → 12 h.</li>
<li>A ki efficiency B se double hai toh A aadha time lega.</li></ul>`},
{t:'Probability & Counting',h:`<ul>
<li><b>P(kam se kam ek) = 1 − P(koi bhi nahi)</b> — sabse powerful formula!</li>
<li>Independent events: multiply. Mutually exclusive: add.</li>
<li>Order matter kare: nPr = n!/(n−r)!. Order nahi: nCr = n!/(r!(n−r)!).</li>
<li>Repeated letters word arrangements: n!/(p!·q!…). Circular arrangements: (n−1)!</li>
<li>Expected tosses first Head tak: 1/p = 2. Do lagatar Heads (HH) tak: 6.</li></ul>`},
{t:'Clocks, Calendars, Numbers',h:`<ul>
<li>Hands ke beech angle = <b>|30H − 5.5M|</b> (agar &gt; 180° ho toh 360 − angle lo).</li>
<li>Hands har <b>720/11 = 65 5/11 min</b> mein overlap karti hain (12h mein 11 baar, 24h mein 22 baar).</li>
<li>Odd days: normal year = 1, leap year = 2. Century year tabhi leap hota hai jab 400 se divisible ho (2000 yes, 2100 no).</li>
<li>n! ke trailing zeros = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …</li>
<li>Sum 1..n = n(n+1)/2. Squares = n(n+1)(2n+1)/6.</li></ul>`}
];

window.PZ = [
{c:'Logic',pdf:1,q:'1. 25 horses, 5 tracks, no stopwatch. Top 3 fastest horses dhundhne ke liye minimum kitni races?',a:`<p><b>7 races.</b> (PDF Round 2 Exact Question!)</p><ul><li><b>Races 1–5:</b> 25 horses ko 5-5 ke 5 groups (A, B, C, D, E) mein daudao. Ab har group ka order pata hai: A1&gt;A2&gt;A3&gt;A4&gt;A5, etc.</li><li><b>Race 6:</b> Paanchon winners (A1, B1, C1, D1, E1) ko daudao. Maan lo finish order A1 &gt; B1 &gt; C1 &gt; D1 &gt; E1 aaya. Toh <b>A1 pakka #1 (fastest overall)</b> hai!</li><li>Ab 2nd aur 3rd kaun ban sakte hain? D1, E1 aur unke poore groups bahar (unse aage kam se kam 3 horses already hain). C2, C3 bhi bahar (C1 se pehle A1, B1 hain). B3 bhi bahar. Sirf <b>5 horses</b> bachte hain: <b>A2, A3, B1, B2, C1</b>.</li><li><b>Race 7:</b> In 5 ko daudao — top 2 overall 2nd aur 3rd honge!</li></ul>`},

{c:'Logic',pdf:1,q:'2. Cube Puzzle: Ek bada 3×3×3 cube 27 chhote cubes se bana hai aur bahar se paint kiya gaya hai. Kitne chhote cubes ke 0, 1, 2, ya 3 faces painted hain?',a:`<p><b>0 faces = 1 · 1 face = 6 · 2 faces = 12 · 3 faces = 8</b> (Total: 1+6+12+8 = 27!). (PDF Round 2 Exact Question!)</p><ul><li><b>3 faces painted (Corners):</b> Cube ke 8 corners hote hain -> <b>8</b>.</li><li><b>2 faces painted (Edges ke beech):</b> 12 edges hote hain, har edge ke beech 1 cube -> 12 × 1 = <b>12</b>.</li><li><b>1 face painted (Faces ka centre):</b> 6 faces hote hain, har face ka beech wala 1 cube -> 6 × 1 = <b>6</b>.</li><li><b>0 faces painted (Bilkul andar):</b> Beech mein chhipa 1 core cube -> <b>1</b>.</li></ul><p><b>General N×N×N Formula (Interviewer follow-up!):</b><br>3 faces = <b>8</b> | 2 faces = <b>12(N−2)</b> | 1 face = <b>6(N−2)²</b> | 0 faces = <b>(N−2)³</b>. (Check N=4: 8, 24, 24, 8 = 64!)</p>`},

{c:'Logic',q:'3. 2 eggs aur 100-floor building. Worst case mein minimum kitne drops chahiye critical floor dhundhne ke liye?',a:`<p><b>14 drops.</b> Agar pehla egg floor x se toot-ta hai, toh dusra egg x−1 floors 1-1 karke check karega (total x). Agar nahi toota, toh agli baar x−1 upar jao taaki worst case hamesha x hi rahe. Equation: <code>x(x+1)/2 ≥ 100</code> -> <b>x = 14</b> (floors: 14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100). 3 eggs ke liye x=9.</p>`},

{c:'Weighing',q:'4. 8 identical balls mein 1 heavy hai. Balance scale pe minimum kitni weighings?',a:`<p><b>2 weighings.</b> Har weighing ke 3 outcomes hote hain (left heavy, right heavy, equal), toh 3² = 9 ≥ 8. Pehle 3 vs 3 tolo: equal aaye toh bache 2 mein 1 vs 1; unequal aaye toh heavy wale 3 mein se 1 vs 1.</p>`},

{c:'Weighing',q:'5. 12 balls mein 1 defective hai (heavy ya light pata nahi). Minimum weighings?',a:`<p><b>3 weighings.</b> 24 cases hain (12 × heavy/light) aur 3³ = 27 ≥ 24. Pehle 1-2-3-4 vs 5-6-7-8 tolo. Equal aaya toh 9-10-11 vs 1-2-3 (known good balls). Unequal (say 1-4 heavy) aaya toh 1-2-5 vs 3-6-9 tolo. Key idea: pans ke beech balls swap karna + good balls use karna taaki har weighing 3 equal hisson mein baante.</p>`},

{c:'Weighing',q:'6. 10 bags mein coins hain, ek bag mein fake coins (9g vs real 10g). Digital scale pe sirf 1 weighing mein kaise pakdoge?',a:`<p>Bag 1 se 1 coin, Bag 2 se 2…, Bag 10 se 10 coins lo (total 55 coins = 550g hona chahiye). Jitne gram kam aaye (e.g., 547g -> 3g kam), wahi bag fake hai (Bag 3).</p>`},

{c:'Weighing',q:'7. 1 kg se 40 kg tak har integer weight balance pe tolne ke liye minimum weights?',a:`<p><b>4 weights: 1, 3, 9, 27</b> (powers of 3 — balanced ternary! Dono pans pe rakh sakte ho). Agar sirf ek pan pe rakh sakte hain toh 1, 2, 4, 8, 16, 32 (6 weights).</p>`},

{c:'Logic',q:'8. Do ropes har ek 60 min mein uneven rate se jalti hain. 45 minutes kaise measure karoge?',a:`<p>Rope A ko <b>dono ends</b> se aur Rope B ko <b>ek end</b> se ek saath jalao. A exact 30 min mein poori jal jayegi (chahe jitni uneven ho). Usi waqt B mein 30 min bache hain — turant B ka dusra end bhi jala do -> woh 15 min mein khatam -> total <b>45 min</b>!</p>`},

{c:'Logic',q:'9. 4-minute aur 7-minute hourglass se exact 9 minutes kaise measure karoge?',a:`<p>t=0: dono start. t=4: 4-min khatam -> flip. t=7: 7-min khatam (4-min mein 1 min bacha) -> 7-min flip. t=8: 4-min khatam (7-min mein 1 min chala hai) -> 7-min ko wapas flip karo taaki woh 1 min wapas chale -> t=9 pe khatam!</p>`},

{c:'Logic',q:'10. Kamre ke bahar 3 switches hain, andar 1 bulb. Andar sirf 1 baar ja sakte ho. Kaun sa switch bulb ka hai?',a:`<p>Switch 1 ko 10 min ON rakh ke OFF karo. Switch 2 ON karke andar jao. Bulb ON hai -> Switch 2. OFF par garam (warm) -> Switch 1. OFF aur thanda -> Switch 3 (heat as second signal!).</p>`},

{c:'Logic',q:'11. 3L aur 5L jug se exact 4L kaise measure karoge?',a:`<p>5L bharo -> 3L mein daalo (5L mein 2L bacha). 3L khali karo -> 2L usme daalo. Phir 5L full bharo aur 3L top-up karo (1L jayega) -> 5L jug mein exact <b>4L</b> bacha! General rule: x measure ho sakta hai iff x is multiple of gcd(a,b) and x ≤ max(a,b).</p>`},

{c:'Logic',q:'12. Bridge & Torch: 4 log raat ko 1 torch se cross karte hain (1, 2, 5, 10 min; max 2 at once). Fastest time?',a:`<p><b>17 minutes.</b> 1 aur 2 jayein (2). 1 wapas (1). <b>5 aur 10 saath jayein (10)</b>. 2 wapas (2). 1 aur 2 jayein (2). Trick: dono slowest (5, 10) ko saath bhejna taaki 10 sirf ek baar lage (19 min galat trap hai).</p>`},

{c:'Logic',q:'13. 1000 bottles mein 1 poisoned hai (24h mein asar karti hai). 24h mein minimum kitne testers chahiye?',a:`<p><b>10 testers.</b> Bottles ko 0–999 binary (10 bits, 2¹⁰=1024) mein number karo. Tester k har us bottle se piye jiski kth bit 1 hai. 24h baad jo testers bimaar padein unka binary pattern poisoned bottle number bata dega!</p>`},

{c:'Logic',q:'14. 3 boxes pe galat labels hain: "Apples", "Oranges", "Mixed". Minimum kitne fruits utha ke sab sahi label karoge?',a:`<p><b>Sirf 1 fruit</b>, "Mixed" wale box se! Kyunki label galat hai, woh mixed nahi ho sakta. Maan lo Apple nikla -> woh box "Apples" hai. Ab "Oranges" wala box oranges nahi ho sakta aur apples toh mil gaya -> woh "Mixed" hai, bacha teesra "Oranges".</p>`},

{c:'Logic',q:'15. 2 doors (freedom/death), 2 guards (1 hamesha sach, 1 hamesha jhooth). Sirf 1 sawaal poochh sakte ho.',a:`<p>Kisi bhi guard se poochho: <b>"Dusra guard freedom ke liye kaun sa door batayega?"</b> Jo door woh bataye, uska <b>opposite door</b> le lo. Dono paths mein exact ek lie pass hota hai, toh answer hamesha death dikhata hai!</p>`},

{c:'Logic',q:'16. 100 prisoners line mein (red/blue hat, aage sabki dikhti hai, piche se bolna shuru). Kitne guaranteed bachenge?',a:`<p><b>99.</b> Sabse piche wala aage odd number of red hats dekh ke "Red" (warna "Blue") bolta hai (parity bit — uska 50% chance). Baaki har prisoner apne aage wale + piche bole gaye reds count karke apni hat exact nikaal leta hai.</p>`},

{c:'Logic',q:'17. Andhere mein table pe 100 coins hain, 10 Heads up. Do piles mein baanto jisme equal Heads hon.',a:`<p>Koi bhi <b>10 coins</b> utha ke alag pile A banao aur un <b>sabhi 10 ko flip kar do</b>! Agar A mein pehle h Heads the toh dusri pile mein 10−h Heads hain; flip karne ke baad A mein bhi 10−h Heads ho jayenge.</p>`},

{c:'Logic',q:'18. Ek gold bar se 7 din roz 1/7 pay karna hai, sirf 2 cuts allowed hain.',a:`<p>Bar ko <b>1, 2 aur 4</b> units mein kaato (binary!). Day 1: 1 do. Day 2: 2 do, 1 wapas lo. Day 3: 1 do. Day 4: 4 do, 1+2 wapas lo… roz exact payment ho jayegi.</p>`},

{c:'Logic',q:'19. Fox, Chicken aur Grain ko boat (farmer + 1 item) se nadi paar karani hai.',a:`<p>1) Chicken le jao. 2) Khali aao, Fox le jao. 3) <b>Chicken wapas le aao!</b> 4) Grain le jao. 5) Khali aake Chicken le jao.</p>`},

{c:'Logic',q:'20. Chessboard ke do opposite corners hata diye. Kya 31 dominoes bache 62 squares cover kar sakte hain?',a:`<p><b>Nahi!</b> Opposite corners same colour ke hote hain (maan lo 2 white gaye -> 32 black, 30 white bache). Har domino 1 black + 1 white cover karta hai, toh 31 dominoes ko 31-31 chahiye (colouring invariant).</p>`},

{c:'Logic',q:'21. Knights sach aur Knaves jhooth bolte hain. A kehta hai: "Hum dono Knaves hain." A aur B kya hain?',a:`<p>Agar A Knight hota toh sach bolta (par statement kehta hai woh Knave hai -> contradiction). Matlab A <b>Knave</b> hai aur statement jhooth hai -> dono knaves nahi hain -> B <b>Knight</b> hai.</p>`},

{c:'Logic',q:'22. 5 Pirates 100 gold coins kaise baant-te hain? (Senior propose karega; ≥50% vote chahiye warna overboard).',a:`<p>Backward induction (DP): 2 pirates (P4,P5) -> (100,0). 3 pirates -> P3 ko 1 vote chahiye -> (99,0,1). 4 pirates -> (99,0,1,0). 5 pirates -> P1 ko 2 votes chahiye -> P3 aur P5 ko 1-1 deke khush karo: <b>(98, 0, 1, 0, 1)</b>!</p>`},

{c:'Logic',q:'23. 3 friends ₹30 dete hain (₹10 each). Manager ₹5 refund karta hai, bellboy ₹2 rakhta hai aur ₹1-₹1 wapas deta hai. 27 + 2 = 29, ₹1 kahan gaya?',a:`<p>Koi ₹1 gayab nahi! Calculation ulta hai: jo ₹27 unhone diye usme <b>already</b> hotel ke ₹25 + bellboy ke ₹2 shamil hain. Sahi hisaab: 27 paid + 3 refunded = 30.</p>`},

{c:'Logic',q:'24. Ek spoon wine water glass mein daali, stir kiya, phir ek spoon mix wine glass mein wapas daala. Kya zyada hai: wine in water ya water in wine?',a:`<p><b>Dono bilkul barabar hain!</b> Dono glasses mein final volume wahi hai jo shuru mein thi — toh jitni wine apne glass se gayi, utna hi water uski jagah aaya.</p>`},

{c:'Math',q:'25. Clock hands ke beech angle 3:15 pe aur 7:20 pe?',a:`<p>|30H − 5.5M|. 3:15 pe: |90 − 82.5| = <b>7.5°</b>. 7:20 pe: |210 − 110| = <b>100°</b>. (Common mistake: 0° bol dena aur bhool jana ki hour hand bhi 0.5°/min chalta hai!)</p>`},

{c:'Math',q:'26. 24 hours mein clock hands kitni baar overlap karti hain? Kitni baar 90° pe hoti hain?',a:`<p>Overlap: <b>22 baar</b> (12h mein 11 baar). Right angle (90°): <b>44 baar</b>.</p>`},

{c:'Math',q:'27. 100 closed doors. Pass k pe har k-th door toggle hota hai (k=1..100). End mein kitne open hain?',a:`<p><b>10 doors</b> (1, 4, 9, 16, …, 100). Door n apne divisors jitni baar toggle hota hai — sirf <b>perfect squares</b> ke odd number of divisors hote hain.</p>`},

{c:'Math',q:'28. Chessboard pe kitne squares aur kitne rectangles hote hain?',a:`<p>Squares: 1² + 2² + … + 8² = <b>204</b>. Rectangles: C(9,2)² = 36² = <b>1296</b>.</p>`},

{c:'Math',q:'29. 100! ke end mein kitne trailing zeros hain?',a:`<p>⌊100/5⌋ + ⌊100/25⌋ = 20 + 4 = <b>24</b>.</p>`},

{c:'Math',q:'30. 10 log ek dusre se ek baar handshake karte hain. Total handshakes? Agar 66 handshakes hue toh kitne log?',a:`<p>n(n−1)/2 = 10·9/2 = <b>45</b>. 66 ke liye n(n−1) = 132 -> <b>12 log</b>.</p>`},

{c:'Math',q:'31. Decagon (10 sides) mein kitne diagonals hote hain?',a:`<p>n(n−3)/2 = 10·7/2 = <b>35</b>.</p>`},

{c:'Math',q:'32. 100 players ka knockout tournament. Total kitne matches khele jayenge?',a:`<p><b>99 matches.</b> Har match mein exact 1 player eliminate hota hai, aur champion ko chhod ke 99 ko eliminate karna hai!</p>`},

{c:'Math',q:'33. Josephus: 100 log circle mein hain, har 2nd eliminate hota hai. Kaun bachega?',a:`<p>n = 2^m + L form likho: 100 = 64 + 36 (L=36). Survivor = 2L + 1 = <b>73</b>.</p>`},

{c:'Math',q:'34. Lily pad roz double hota hai aur Day 48 pe poori lake cover karta hai. Half kab cover ki?',a:`<p><b>Day 47</b> (24 nahi! Agle ek din mein double hoke full ho jata hai).</p>`},

{c:'Math',q:'35. Bat aur ball ₹110 ke hain. Bat ball se ₹100 zyada mehnga hai. Ball kitne ki?',a:`<p>x + (x + 100) = 110 -> <b>₹5</b> (₹10 galat trap hai).</p>`},

{c:'Math',q:'36. 5 machines 5 min mein 5 widgets banati hain. 100 machines 100 widgets kitne min mein?',a:`<p><b>5 minutes</b> (har machine ko 1 widget banane mein 5 min lagte hain, sab parallel chal rahi hain).</p>`},

{c:'Math',q:'37. Andhere drawer mein 10 black aur 10 white socks hain. Matching pair ke liye min kitne? Black pair ke liye?',a:`<p>Koi bhi matching pair: <b>3</b> (Pigeonhole). Guaranteed black pair: 10 white + 2 black = <b>12</b>.</p>`},

{c:'Math',q:'38. Earth ke charon taraf tight rope hai. Agar charon taraf 1 m upar uthayein toh kitni lambi rope aur chahiye?',a:`<p>2π(R+1) − 2πR = <b>2π ≈ 6.28 m</b> (radius pe depend hi nahi karta!).</p>`},

{c:'Math',q:'39. 5 cigarette butts se 1 nayi banti hai. 25 butts se total kitni pi sakte ho?',a:`<p>25 -> 5 cigarettes -> unke 5 butts -> 1 aur cigarette -> total <b>6</b>.</p>`},

{c:'Math',q:'40. Ek brick ka weight 1 kg + half brick hai. Poori brick ka weight?',a:`<p>b = 1 + b/2 -> <b>2 kg</b>.</p>`},

{c:'Math',q:'41. Snail 10 m well mein din mein 3 m chadhta hai aur raat ko 2 m fisalta hai. Bahar kab niklega?',a:`<p><b>8 din!</b> 7 din-raat mein 7 m pe hoga; 8th day ko 3 m chadh ke bahar nikal jayega (fisalne ka chance hi nahi).</p>`},

{c:'Math',q:'42. Next number: 2, 6, 12, 20, 30, ?',a:`<p><b>42</b> (n(n+1), ya differences +4, +6, +8, +10, +12).</p>`},

{c:'Math',q:'43. Aaj Monday hai toh 61 din baad kaun sa din hoga?',a:`<p>61 mod 7 = 5. Monday + 5 = <b>Saturday</b>.</p>`},

{c:'Probability',q:'44. Monty Hall: 3 doors (1 car, 2 goats). Tumne ek chuna, host ne ek goat khola. Switch karein?',a:`<p><b>Haan, switch karo!</b> Jeetne ki probability <b>2/3</b> ho jati hai (pehla pick sirf 1/3 sahi hota hai).</p>`},

{c:'Probability',q:'45. Do dice fekne pe sum = 7 ki probability? Kam se kam ek 6 aane ki?',a:`<p>Sum 7: 6/36 = <b>1/6</b>. At least one 6: 1 − (5/6)² = <b>11/36</b>.</p>`},

{c:'Probability',q:'46. Do bachchon mein kam se kam ek boy hai. Dono boys hone ki probability?',a:`<p>Cases: BB, BG, GB (GG hata do) -> <b>1/3</b>. (Agar bole "bada bachcha boy hai" toh 1/2.)</p>`},

{c:'Probability',q:'47. Birthday Paradox: kitne log hon ki 2 logon ka same birthday hone ka chance > 50% ho?',a:`<p><b>23 log!</b> 1 − (365/365 × 364/365 × … × 343/365) ≈ 0.507 (yahi reason hash collisions jaldi hone ka hai).</p>`},

{c:'Probability',q:'48. Fair coin pe first Head aane ke expected tosses? Do lagatar Heads (HH) ke?',a:`<p>First Head: <b>2</b> (1/p). Do lagatar Heads (HH): E = ½(1+E) + ¼(2+E) + ¼·2 -> <b>6 tosses</b>.</p>`},

{c:'Probability',q:'49. Triangle ke 3 corners pe 3 ants random direction mein chalti hain. Collision na hone ki probability?',a:`<p>Sirf tab nahi takrayengi jab teeno clockwise ya teeno anti-clockwise jayein: 2/8 = <b>1/4</b> (collision = 3/4).</p>`},

{c:'Probability',q:'50. Ek stick ko 2 random jagah toda. Teeno tukde triangle banayenge iski probability?',a:`<p><b>1/4</b> (har tukda &lt; half length hona chahiye).</p>`},

{c:'Probability',q:'51. Bag mein 3 red, 2 blue balls. Bina replacement 2 nikali. P(both red)? P(1 red, 1 blue)?',a:`<p>Both red: (3/5)×(2/4) = <b>3/10</b>. One of each: (3·2)/C(5,2) = <b>3/5</b>.</p>`},

{c:'Probability',q:'52. Ek die ko 4 baar roll karne pe kam se kam ek 6 aane ki probability?',a:`<p>1 − (5/6)⁴ = 1 − 625/1296 ≈ <b>0.518</b>.</p>`},

{c:'TSD',q:'53. Do trains (120m aur 80m) 42 km/h aur 30 km/h se chal rahi hain. Opposite aur same direction mein cross karne ka time?',a:`<p>Total distance = 200 m. Opposite: 72 km/h = 20 m/s -> <b>10 s</b>. Same: 12 km/h = 10/3 m/s -> <b>60 s</b>.</p>`},

{c:'TSD',q:'54. Train ek pole 15s mein aur 100m platform 25s mein cross karti hai. Length aur speed?',a:`<p>Extra 100m ko 10s lage -> speed = <b>10 m/s (36 km/h)</b>, length = 10 × 15 = <b>150 m</b>.</p>`},

{c:'TSD',q:'55. 5 km/h se chalne pe 10 min late, 6 km/h se 5 min early. Distance kitna hai?',a:`<p>Time diff = 15 min = 1/4 h. d/5 − d/6 = 1/4 -> d/30 = 1/4 -> <b>7.5 km</b>.</p>`},

{c:'TSD',q:'56. 400m circular track pe A (5 m/s) aur B (3 m/s) kab pehli baar milenge aur kab start pe saath honge?',a:`<p>Same dir: 400/(5−3) = <b>200 s</b>. Opposite: 400/(5+3) = <b>50 s</b>. Start pe saath: LCM(80, 400/3) = <b>400 s</b>.</p>`},

{c:'TSD',q:'57. Jane ki speed 60 km/h aur aane ki 40 km/h. Average speed?',a:`<p>2xy/(x+y) = 2·60·40/100 = <b>48 km/h</b> (50 nahi!).</p>`},

{c:'TSD',q:'58. Do trains 100 km door hain (40 aur 60 km/h se aa rahi hain), unke beech bird 80 km/h se udti hai takrane tak. Bird kitna udi?',a:`<p>Trains milengi 100/(40+60) = 1 hour mein -> Bird 1 ghante udi = <b>80 km</b>! (Infinite series mat jodo.)</p>`},

{c:'Work',q:'59. A 10 din mein aur B 15 din mein kaam karta hai. Saath mein? Agar A 3 din baad chala jaye toh B bacha kaam kitne din mein?',a:`<p>Saath: 1/10 + 1/15 = 1/6 -> <b>6 days</b>. 3 din mein aadha kaam hua; bacha aadha B 1/15 rate se <b>7.5 days</b> mein karega.</p>`},

{c:'Work',q:'60. Ek pipe tank 6h mein bharta hai, leak 12h mein khali karta hai. Leak ke saath kitne ghante?',a:`<p>Net = 1/6 − 1/12 = 1/12 -> <b>12 hours</b>.</p>`},

{c:'Work',q:'61. 12 men 8 din mein kaam karte hain. 16 men kitne din? 4 din mein kitne men?',a:`<p>12 × 8 = 96 man-days. 16 men -> 96/16 = <b>6 days</b>. 4 din -> 96/4 = <b>24 men</b>.</p>`},

{c:'Logic',q:'62. Ek round cake ko sirf 3 straight cuts se 8 equal pieces mein kaise kaatoge?',a:`<p>2 perpendicular vertical cuts (+ shape mein) = 4 pieces. Phir <b>1 horizontal cut</b> cake ki height ke beech se maaro = 4 × 2 = <b>8 pieces</b>!</p>`},

{c:'Math',q:'63. Camel & Bananas: 3000 bananas hain, market 1000 km door hai, camel max 1000 le ja sakta hai aur 1 banana/km khata hai. Max kitne market pahunchenge?',a:`<p><b>533 bananas.</b> Stopover strategy: pehle 200 km pe 3 trips (5 trips of 1 km = 5 bananas/km cost): 1000 bananas kharch hoke 2000 bachenge (at 200 km). Agle 333.33 km pe 2 trips (3 bananas/km): 1000 kharch hoke 1000 bachenge (at 533.33 km). Bache 466.67 km seedha jaake ~<b>533</b> pahunchenge!</p>`},

{c:'Math',q:'64. m × n chocolate bar ko 1×1 pieces mein todne ke liye minimum kitne breaks chahiye (bina stack kiye)?',a:`<p><b>m·n − 1 breaks</b> (order koi bhi ho!). Har break se total pieces ki ginti exact +1 badhti hai; 1 piece se m·n pieces tak pahunchne ke liye hamesha m·n − 1 breaks lagenge.</p>`},

{c:'Probability',q:'65. 50 white aur 50 black balls aur 2 empty jars diye hain. Balls ko kaise baanto ki random jar se random ball white nikalne ka chance maximum ho?',a:`<p><b>Ek jar mein sirf 1 white ball daalo, aur dusre jar mein baaki 49 white + 50 black!</b> Probability = ½(1) + ½(49/99) ≈ <b>74.75%</b> (50% nahi!).</p>`},

{c:'Logic',q:'66. 16 horses, 4 tracks (25 horses ka variation): top 3 fastest dhundhne ke liye minimum races?',a:`<p><b>6 races:</b> 4 group races (1–4) + winners race (5 -> A1 = #1) + race of {A2, A3, B1, B2, C1} = 5 horses? Wait: 4 tracks mein top 4 candidates {A2, B1, C1} aur A3/B2 ko handle karne ke liye 6th race (4 tracks -> A2, A3, B1, B2; ya top 2 ke liye 6 races, top 3 ke liye {A2,A3,B1,B2,C1} = 5 horses par 4 tracks hain isliye <b>7 races</b> lagti hain!). Yeh variation interviewer tricky checks ke liye poochhta hai!</p>`}
];
