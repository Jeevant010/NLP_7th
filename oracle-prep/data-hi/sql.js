window.SQLQ = [
{pdf:1,q:'1. Second-highest salary (agar na ho toh NULL return karo)',a:`<p><b>Sochne ka tareeka (PDF Round 3 Follow-up!):</b> Second highest = sabse badi salary se chhoti salaries mein MAX. Is subquery trick ka sabse bada fayda yeh hai ki agar table mein 1 row ya sab same salary hon, toh yeh automatically <code>NULL</code> return karta hai (jo interviewers aur LeetCode 176 expect karte hain). Ties pe puchh lena: 100, 100, 90 mein kya 90 chahiye? Haan, <code>&lt; MAX</code> aur <code>DISTINCT</code> dono 90 dete hain.</p>`,post:`SELECT MAX(salary) AS second_highest
FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);

-- Oracle 12c+ alternative (no rows if missing, wrap in SELECT (...) FROM dual for NULL):
SELECT DISTINCT salary FROM Employee
ORDER BY salary DESC
OFFSET 1 ROWS FETCH NEXT 1 ROWS ONLY;`},

{q:'2. Nth-highest salary (kisi bhi N ke liye)',a:`<p><b>Think:</b> Bina gaps ke rank karo (<code>DENSE_RANK()</code>) aur <code>rnk = N</code> pick karo. <code>ROW_NUMBER</code> ties tod dega aur <code>RANK</code> numbers skip kar dega.</p>`,post:`SELECT DISTINCT salary
FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM Employee
)
WHERE rnk = :n;`},

{q:'3. ROW_NUMBER vs RANK vs DENSE_RANK ek saath',a:`<p>Salaries 300, 200, 200, 100 pe: ROW_NUMBER -> 1,2,3,4 (exact 1 row pick karne ke liye). RANK -> 1,2,2,4 (gap aata hai). DENSE_RANK -> 1,2,2,3 (no gap — Nth highest ke liye best).</p>`,post:`SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS drnk
FROM Employee;`},

{q:'4. Har department ki Top 3 salaries (with ties)',a:`<p><b>Think:</b> "Per department" matlab <code>PARTITION BY dept_id</code>. Window function <code>WHERE</code> mein nahi chal sakta kyunki WHERE SELECT se pehle run hota hai — isliye CTE/subquery mein rank banao aur bahar filter karo.</p>`,post:`WITH ranked AS (
  SELECT e.name, e.salary, e.dept_id,
         DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM Employee e
)
SELECT d.name AS department, r.name, r.salary
FROM ranked r
JOIN Department d ON d.id = r.dept_id
WHERE r.rnk <= 3
ORDER BY d.name, r.salary DESC;`},

{q:'5. Har department ka highest-paid employee (with name)',a:`<p><b>Think:</b> Sirf GROUP BY se name nahi milta. Ya toh tuple IN lagao ya <code>DENSE_RANK() = 1</code>.</p>`,post:`SELECT e.dept_id, e.name, e.salary
FROM Employee e
WHERE (e.dept_id, e.salary) IN (
  SELECT dept_id, MAX(salary) FROM Employee GROUP BY dept_id
);`},

{q:'6. Woh employees jo apne manager se zyada kamate hain (Self Join)',a:`<p><b>Think:</b> Manager bhi Employee table ki hi ek row hai — alag alias se self-join maaro.</p>`,post:`SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary
FROM Employee e
JOIN Employee m ON e.manager_id = m.id
WHERE e.salary > m.salary;`},

{q:'7. Apne department ki average se zyada kamane wale employees',a:`<p><b>Think:</b> Window function single table scan mein kaam karta hai (interviewer yeh simpler/faster approach pasand karte hain!).</p>`,post:`SELECT name, dept_id, salary
FROM (
  SELECT name, dept_id, salary,
         AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
  FROM Employee
)
WHERE salary > dept_avg;`},

{q:'8. 5 se zyada employees wale departments',a:`<p><b>Think:</b> Group ke upar condition <code>HAVING</code> mein lagti hai, <code>WHERE</code> mein nahi.</p>`,post:`SELECT d.name, COUNT(*) AS headcount
FROM Employee e
JOIN Department d ON d.id = e.dept_id
GROUP BY d.name
HAVING COUNT(*) > 5;`},

{q:'9. Har department ka count — empty departments (0) samet!',a:`<p><b>Think:</b> Department se <b>LEFT JOIN</b> karo, aur <code>COUNT(e.id)</code> gino, <code>COUNT(*)</code> nahi! Kyunki empty dept ki ek NULL row hoti hai jis par COUNT(*) 1 de dega jabki answer 0 hai.</p>`,post:`SELECT d.name, COUNT(e.id) AS headcount
FROM Department d
LEFT JOIN Employee e ON e.dept_id = d.id
GROUP BY d.name
ORDER BY headcount DESC;`},

{q:'10. Jin customers ne kabhi order nahi kiya (NOT IN vs NOT EXISTS NULL trap)',a:`<p><b>Trap:</b> Agar subquery ek bhi NULL return kare, toh <code>NOT IN</code> poori query mein <b>0 rows</b> deta hai! Hamesha <code>NOT EXISTS</code> ya <code>LEFT JOIN ... IS NULL</code> likho.</p>`,post:`SELECT c.name
FROM Customer c
WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.cust_id = c.id);`},

{q:'11. Duplicate emails dhundhna',a:`<p>GROUP BY + HAVING COUNT(*) > 1.</p>`,post:`SELECT email, COUNT(*) AS times
FROM Person
GROUP BY email
HAVING COUNT(*) > 1;`},

{q:'12. Duplicate rows delete karna (smallest id rakh ke)',a:`<p>Oracle mein <code>ROWID</code> trick ya portable <code>ROW_NUMBER()</code>.</p>`,post:`-- Oracle ROWID:
DELETE FROM Person
WHERE ROWID NOT IN (SELECT MIN(ROWID) FROM Person GROUP BY email);

-- Portable:
DELETE FROM Person
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn FROM Person
  ) WHERE rn > 1
);`},

{q:'13. Har customer ke orders ka running total',a:`<p><code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> explicit likhna zaroori hai taaki same-date rows ek saath lump na hon.</p>`,post:`SELECT cust_id, order_date, amount,
       SUM(amount) OVER (PARTITION BY cust_id ORDER BY order_date, id
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM Orders;`},

{q:'14. 3-order moving average',a:`<p>Sliding window frame <code>2 PRECEDING AND CURRENT ROW</code>.</p>`,post:`SELECT cust_id, order_date, amount,
       ROUND(AVG(amount) OVER (PARTITION BY cust_id ORDER BY order_date
                               ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg_3
FROM Orders;`},

{q:'15. Month-over-Month revenue growth (LAG)',a:`<p>Pehle month-wise aggregate karo, phir <code>LAG</code> se pichhle month se compare karo (<code>NULLIF</code> zero division bachata hai).</p>`,post:`WITH monthly AS (
  SELECT TRUNC(order_date, 'MM') AS month, SUM(amount) AS revenue
  FROM Orders GROUP BY TRUNC(order_date, 'MM')
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS prev_rev,
       ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 2) AS growth_pct
FROM monthly ORDER BY month;`},

{q:'16. Har customer ka latest order',a:`<p>Har group se exact 1 row chahiye toh <code>ROW_NUMBER() = 1</code>.</p>`,post:`WITH ranked AS (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY cust_id ORDER BY order_date DESC, id DESC) AS rn
  FROM Orders o
)
SELECT id, cust_id, amount, order_date FROM ranked WHERE rn = 1;`},

{q:'17. Lagatar kam se kam 3 baar aane wale numbers (LC 180)',a:`<p><code>LEAD(num, 1)</code> aur <code>LEAD(num, 2)</code> se agle 2 rows compare karo.</p>`,post:`SELECT DISTINCT num AS consecutive_num
FROM (
  SELECT num, LEAD(num, 1) OVER (ORDER BY id) AS n1, LEAD(num, 2) OVER (ORDER BY id) AS n2
  FROM Logs
)
WHERE num = n1 AND num = n2;`},

{q:'18. Har department ka total salary mein percentage share',a:`<p>Aggregate ke upar window function: <code>SUM(SUM(salary)) OVER ()</code>.</p>`,post:`SELECT dept_id, SUM(salary) AS dept_total,
       ROUND(100 * SUM(salary) / SUM(SUM(salary)) OVER (), 2) AS pct_of_total
FROM Employee GROUP BY dept_id ORDER BY pct_of_total DESC;`},

{q:'19. Pivot: har department mein salary bands ka count',a:`<p><code>CASE</code> inside <code>SUM()</code> har DB mein kaam karta hai.</p>`,post:`SELECT dept_id,
       SUM(CASE WHEN salary < 50000 THEN 1 ELSE 0 END) AS low,
       SUM(CASE WHEN salary BETWEEN 50000 AND 100000 THEN 1 ELSE 0 END) AS mid,
       SUM(CASE WHEN salary > 100000 THEN 1 ELSE 0 END) AS high
FROM Employee GROUP BY dept_id;`},

{q:'20. Org Hierarchy: har employee aur uska level',a:`<p>Oracle ka native <code>CONNECT BY</code> ya portable Recursive CTE.</p>`,post:`-- Oracle native:
SELECT LEVEL AS lvl, LPAD(' ', 2 * (LEVEL - 1)) || name AS org_chart
FROM Employee START WITH manager_id IS NULL CONNECT BY PRIOR id = manager_id;

-- Recursive CTE (Oracle mein RECURSIVE keyword nahi likhte):
WITH chain (id, name, manager_id, lvl) AS (
  SELECT id, name, manager_id, 1 FROM Employee WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.lvl + 1 FROM Employee e JOIN chain c ON e.manager_id = c.id
) SELECT * FROM chain ORDER BY lvl;`},

{q:'21. 2023 aur 2024 dono mein order karne wale customers',a:`<p><code>HAVING COUNT(DISTINCT year) = 2</code> ya <code>INTERSECT</code>.</p>`,post:`SELECT cust_id FROM Orders
WHERE EXTRACT(YEAR FROM order_date) IN (2023, 2024)
GROUP BY cust_id
HAVING COUNT(DISTINCT EXTRACT(YEAR FROM order_date)) = 2;`},

{q:'22. Har department ki Median salary',a:`<p>Oracle mein built-in <code>MEDIAN()</code> hota hai; standard SQL mein <code>PERCENTILE_CONT(0.5)</code>.</p>`,post:`SELECT dept_id, MEDIAN(salary) AS median_sal FROM Employee GROUP BY dept_id;`},

{q:'23. ID sequence mein missing gaps dhundhna',a:`<p><code>LEAD(id)</code> se agla id dekho; jahan diff > 1 wahan gap hai.</p>`,post:`SELECT id + 1 AS gap_start, next_id - 1 AS gap_end
FROM (SELECT id, LEAD(id) OVER (ORDER BY id) AS next_id FROM Orders)
WHERE next_id - id > 1;`},

{q:'24. Ek UPDATE se values swap karna (m ↔ f)',a:`<p>UPDATE mein saare right-hand sides purani row se read hote hain.</p>`,post:`UPDATE Salary SET sex = CASE sex WHEN 'm' THEN 'f' ELSE 'm' END;`},

{q:'25. Upsert: naya ho toh insert, purana ho toh update (Oracle MERGE)',a:`<p>Data loading ka classic Oracle interview query.</p>`,post:`MERGE INTO Employee t
USING (SELECT 101 AS id, 'Asha' AS name, 95000 AS salary FROM dual) s ON (t.id = s.id)
WHEN MATCHED THEN UPDATE SET t.salary = s.salary
WHEN NOT MATCHED THEN INSERT (id, name, salary) VALUES (s.id, s.name, s.salary);`},

{q:'26. Join Row-Count Quiz (Duplicates multiply!)',a:`<p>A=(1,2,3), B=(2,3,4): INNER=2, LEFT=3, FULL OUTER=4, CROSS=9. <b>Duplicate trap:</b> agar A=(1,1,2) aur B=(1,1,3), toh INNER JOIN pe 1 ke liye 2×2 = <b>4 rows</b> aayengi!</p>`,post:`SELECT a.id, b.id FROM A a FULL OUTER JOIN B b ON a.id = b.id;`},

{pdf:1,q:'27. [PDF EXACT HARD SQL] Highest Number of Direct Reports (& Total Subtree Reports!) wale Manager ka Name',a:`<p><b>PDF Round 3 Exact Question!</b> Diye gaye tables: <code>Employee_Table(Employee_id, Name)</code> aur <code>Manager_Table(Employee_id, Manager_id)</code> (PDF mein galti se 2nd column pe bhi Name likha tha).</p>
<p><b>Dhyan do — PDF ke Page 3 mein 2 alag baatein dikh rahi hain:</b><br>
• Literal data mein: <code>1→2, 2→4, 3→4, 4→5, 5→NULL, 6→7, 7→8, 8→NULL</code>. Agar sirf <b>Direct Reports</b> ginein toh Manager <b>4 (D)</b> ke 2 direct reports (2, 3) hain, baaki sabke 1.<br>
• Par PDF ke sketch mein likha hai <code>5-4-(2,3)</code> ("Here answer is 5 directs")! Matlab interviewer ya toh <b>Total Reports (Direct + Indirect hierarchy)</b> maang raha tha (jisme 5 ke neeche 4,2,3,1 = 4 log hain vs 8 ke neeche 7,6 = 2 log!), ya table recall mein thoda farq tha.</p>
<p><b>Interview mein killer move:</b> Interviewer se poocho: <i>"Sir, kya humein sirf Direct Reports count karne hain, ya Total Reports (direct + indirect hierarchy)?"</i> Aur dono queries likh ke dikha do!</p>`,post:`-- PART A: Direct Reports Only (tie-safe using DENSE_RANK)
WITH direct_counts AS (
  SELECT m.Manager_id, COUNT(*) AS cnt
  FROM Manager_Table m
  WHERE m.Manager_id IS NOT NULL
  GROUP BY m.Manager_id
),
ranked AS (
  SELECT e.Name, dc.cnt, DENSE_RANK() OVER (ORDER BY dc.cnt DESC) AS rnk
  FROM direct_counts dc
  JOIN Employee_Table e ON e.Employee_id = dc.Manager_id
)
SELECT Name, cnt FROM ranked WHERE rnk = 1;
-- Shortcut (Oracle 12c+, if no ties or WITH TIES):
-- SELECT e.Name FROM Manager_Table m JOIN Employee_Table e ON m.Manager_id = e.Employee_id
-- GROUP BY e.Employee_id, e.Name ORDER BY COUNT(*) DESC FETCH FIRST 1 ROW WITH TIES;

-- PART B: Total Reports (Direct + Indirect Subordinates) -> Gives Manager 5 (E)!
WITH hierarchy (root_mgr, emp_id) AS (
  SELECT Manager_id, Employee_id FROM Manager_Table WHERE Manager_id IS NOT NULL
  UNION ALL
  SELECT h.root_mgr, m.Employee_id
  FROM hierarchy h
  JOIN Manager_Table m ON m.Manager_id = h.emp_id
)
SELECT e.Name, COUNT(*) AS total_reports
FROM hierarchy h
JOIN Employee_Table e ON e.Employee_id = h.root_mgr
GROUP BY e.Employee_id, e.Name
ORDER BY total_reports DESC
FETCH FIRST 1 ROW WITH TIES;

-- Oracle native CONNECT BY alternative for Part B:
-- SELECT root_name, COUNT(*) FROM (
--   SELECT CONNECT_BY_ROOT(e.Name) AS root_name, m.Employee_id
--   FROM Manager_Table m JOIN Employee_Table e ON m.Employee_id = e.Employee_id
--   WHERE LEVEL > 1
--   CONNECT BY PRIOR m.Employee_id = m.Manager_id
-- ) GROUP BY root_name ORDER BY COUNT(*) DESC FETCH FIRST 1 ROW WITH TIES;`},

{pdf:1,q:'28. Woh Employees jinke koi Direct Reports nahi (Leaf / Non-Managers) — NULL Trap!',a:`<p>PDF table mein <code>Manager_id</code> mein <code>NULL</code> hai (5 aur 8 ke liye). Agar kisi ne <code>WHERE Employee_id NOT IN (SELECT Manager_id FROM Manager_Table)</code> likha, toh <b>0 ROWS aayengi!</b> Kyunki <code>x NOT IN (2, 4, 5, 7, 8, NULL)</code> hamesha UNKNOWN hota hai!</p>`,post:`-- Safe Method 1: NOT EXISTS
SELECT e.Employee_id, e.Name
FROM Employee_Table e
WHERE NOT EXISTS (
  SELECT 1 FROM Manager_Table m WHERE m.Manager_id = e.Employee_id
);

-- Safe Method 2: NOT IN with explicit IS NOT NULL
SELECT e.Name FROM Employee_Table e
WHERE e.Employee_id NOT IN (
  SELECT Manager_id FROM Manager_Table WHERE Manager_id IS NOT NULL
);`},

{q:'29. Sabse zyada average salary wala Department (tie-safe)',a:`<p>Aggregate ke upar <code>DENSE_RANK() OVER (ORDER BY AVG(salary) DESC)</code> seedha chalta hai!</p>`,post:`WITH dept_avg AS (
  SELECT d.name, AVG(e.salary) AS avg_sal,
         DENSE_RANK() OVER (ORDER BY AVG(e.salary) DESC) AS rnk
  FROM Department d
  JOIN Employee e ON e.dept_id = d.id
  GROUP BY d.id, d.name
)
SELECT name, ROUND(avg_sal, 2) AS avg_sal FROM dept_avg WHERE rnk = 1;`},

{q:'30. Same salary share karne wale employees & Symmetric pairs',a:`<p><code>GROUP BY salary HAVING COUNT(*) > 1</code> self-join se bahut clean aur fast hai.</p>`,post:`SELECT name, salary FROM Employee
WHERE salary IN (SELECT salary FROM Employee GROUP BY salary HAVING COUNT(*) > 1);`}
];
