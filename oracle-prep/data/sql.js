window.SQLQ = [
{q:'1. Second-highest salary (return NULL if there isn\'t one)',a:`<p><b>Think:</b> "Second highest" means the maximum of everything below the maximum. The subquery method returns NULL automatically when there's no second value, which is what LeetCode 176 and many interviewers expect. Ask about ties: does 100, 100, 90 have 90 as the second highest? With DISTINCT logic, yes.</p>`,post:`SELECT MAX(salary) AS second_highest
FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);

-- Oracle 12c+ alternative (returns no row instead of NULL):
SELECT DISTINCT salary FROM Employee
ORDER BY salary DESC
OFFSET 1 ROWS FETCH NEXT 1 ROWS ONLY;`},
{q:'2. Nth-highest salary (generalise to any N)',a:`<p><b>Think:</b> rank the salaries without gaps (<b>DENSE_RANK</b>) and pick rank N. ROW_NUMBER would split ties, and RANK would skip numbers after ties.</p>`,post:`SELECT DISTINCT salary
FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM Employee
)
WHERE rnk = :n;          -- Oracle bind variable; use 3 for the 3rd highest`},
{q:'3. ROW_NUMBER vs RANK vs DENSE_RANK side by side',a:`<p>For salaries 300, 200, 200, 100: ROW_NUMBER gives 1, 2, 3, 4 (unique even for ties, so use it to pick exactly one row). RANK gives 1, 2, 2, 4 (a gap after the tie). DENSE_RANK gives 1, 2, 2, 3 (no gap, so use it for "Nth highest" and "top N per group").</p>`,post:`SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS drnk
FROM Employee;`},
{q:'4. Top 3 salaries in each department (with ties)',a:`<p><b>Think:</b> "per group" means <code>PARTITION BY</code>. A window function can't be used in WHERE, because WHERE runs before SELECT, so compute the rank in a subquery or CTE and filter outside.</p>`,post:`WITH ranked AS (
  SELECT e.name, e.salary, e.dept_id,
         DENSE_RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM Employee e
)
SELECT d.name AS department, r.name, r.salary
FROM ranked r
JOIN Department d ON d.id = r.dept_id
WHERE r.rnk <= 3
ORDER BY d.name, r.salary DESC;`},
{q:'5. Highest-paid employee(s) in each department, with names',a:`<p><b>Think:</b> GROUP BY alone loses the names, because you can't select name without grouping by it. Either match on (dept, max salary) with a subquery, or use a rank and keep rank 1. Both handle ties.</p>`,post:`SELECT e.dept_id, e.name, e.salary
FROM Employee e
WHERE (e.dept_id, e.salary) IN (
  SELECT dept_id, MAX(salary) FROM Employee GROUP BY dept_id
);`},
{q:'6. Employees who earn more than their manager',a:`<p><b>Think:</b> the manager is also a row in Employee, so join the table to itself (a <b>self join</b>) with different aliases.</p>`,post:`SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary
FROM Employee e
JOIN Employee m ON e.manager_id = m.id
WHERE e.salary > m.salary;`},
{q:'7. Employees earning above their department\'s average',a:`<p><b>Think:</b> a correlated subquery runs once per row, which is easy to read. The window version scans the table once, which is the "simpler and faster" answer interviewers like.</p>`,post:`-- window function version (single scan)
SELECT name, dept_id, salary
FROM (
  SELECT name, dept_id, salary,
         AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
  FROM Employee
)
WHERE salary > dept_avg;

-- correlated subquery version
SELECT e.name, e.salary FROM Employee e
WHERE e.salary > (SELECT AVG(x.salary) FROM Employee x WHERE x.dept_id = e.dept_id);`},
{q:'8. Departments with more than 5 employees',a:`<p><b>Think:</b> a condition on a <b>group</b> goes in HAVING, not WHERE. WHERE filters rows before grouping.</p>`,post:`SELECT d.name, COUNT(*) AS headcount
FROM Employee e
JOIN Department d ON d.id = e.dept_id
GROUP BY d.name
HAVING COUNT(*) > 5;`},
{q:'9. Employee count per department, including empty departments',a:`<p><b>Think:</b> to keep departments with no employees you need a <b>LEFT JOIN</b> from Department. Count <code>e.id</code>, not <code>*</code>: an empty department produces one row of NULLs, so COUNT(*) would give 1 when the answer is 0.</p>`,post:`SELECT d.name, COUNT(e.id) AS headcount
FROM Department d
LEFT JOIN Employee e ON e.dept_id = d.id
GROUP BY d.name
ORDER BY headcount DESC;`},
{q:'10. Customers who never placed an order (and the NOT IN trap)',a:`<p><b>Think:</b> this is an anti-join. NOT EXISTS and LEFT JOIN … IS NULL are both safe. <b>NOT IN breaks if the subquery returns a NULL</b>: <code>x NOT IN (1, NULL)</code> is never true, so you'd get no rows at all.</p>`,post:`SELECT c.name
FROM Customer c
WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.cust_id = c.id);

-- equivalent
SELECT c.name
FROM Customer c
LEFT JOIN Orders o ON o.cust_id = c.id
WHERE o.id IS NULL;`},
{q:'11. Find duplicate emails',a:`<p><b>Think:</b> group by the value and keep groups whose count is greater than 1.</p>`,post:`SELECT email, COUNT(*) AS times
FROM Person
GROUP BY email
HAVING COUNT(*) > 1;`},
{q:'12. Delete duplicate rows, keeping the smallest id',a:`<p><b>Think:</b> keep one row per email (the minimum id, or the minimum ROWID in Oracle) and delete the rest. The ROW_NUMBER version is the most flexible, because you choose which row to keep with ORDER BY.</p>`,post:`-- Oracle, ROWID
DELETE FROM Person
WHERE ROWID NOT IN (SELECT MIN(ROWID) FROM Person GROUP BY email);

-- by id, with ROW_NUMBER (works in Oracle and PostgreSQL)
DELETE FROM Person
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn
    FROM Person
  ) WHERE rn > 1
);`},
{q:'13. Running total of each customer\'s orders',a:`<p><b>Think:</b> SUM as a window function with ORDER BY gives a cumulative sum. State the frame explicitly: the default frame with ORDER BY is RANGE, which lumps rows with the same date together.</p>`,post:`SELECT cust_id, order_date, amount,
       SUM(amount) OVER (PARTITION BY cust_id ORDER BY order_date, id
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM Orders;`},
{q:'14. 3-order moving average',a:`<p><b>Think:</b> the same window function with a sliding frame of the current row and the 2 before it.</p>`,post:`SELECT cust_id, order_date, amount,
       ROUND(AVG(amount) OVER (PARTITION BY cust_id ORDER BY order_date
                               ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moving_avg_3
FROM Orders;`},
{q:'15. Month-over-month revenue growth (LAG)',a:`<p><b>Think:</b> aggregate by month first, then compare each month with the previous one using LAG. NULLIF prevents division by zero.</p>`,post:`WITH monthly AS (
  SELECT TRUNC(order_date, 'MM') AS month, SUM(amount) AS revenue   -- Oracle month start
  FROM Orders
  GROUP BY TRUNC(order_date, 'MM')
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS prev_revenue,
       ROUND(100 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 2) AS growth_pct
FROM monthly
ORDER BY month;`},
{q:'16. Latest order for each customer',a:`<p><b>Think:</b> you want exactly one row per group, so use ROW_NUMBER partitioned by customer and ordered by date descending, then keep rn = 1.</p>`,post:`WITH ranked AS (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY cust_id ORDER BY order_date DESC, id DESC) AS rn
  FROM Orders o
)
SELECT id, cust_id, amount, order_date
FROM ranked
WHERE rn = 1;`},
{q:'17. Numbers that appear at least 3 times in a row (Logs table)',a:`<p><b>Think:</b> compare each row with the next two using LEAD (or the previous two using LAG). This is LeetCode 180, a common "consecutive" pattern.</p>`,post:`SELECT DISTINCT num AS consecutive_num
FROM (
  SELECT num,
         LEAD(num, 1) OVER (ORDER BY id) AS n1,
         LEAD(num, 2) OVER (ORDER BY id) AS n2
  FROM Logs
)
WHERE num = n1 AND num = n2;`},
{q:'18. Each department\'s share of total salary',a:`<p><b>Think:</b> a window function over an aggregate. <code>SUM(SUM(salary)) OVER ()</code> is the grand total, available on every group row, so no second query is needed.</p>`,post:`SELECT dept_id,
       SUM(salary) AS dept_total,
       ROUND(100 * SUM(salary) / SUM(SUM(salary)) OVER (), 2) AS pct_of_total
FROM Employee
GROUP BY dept_id
ORDER BY pct_of_total DESC;`},
{q:'19. Pivot: employees per salary band in each department',a:`<p><b>Think:</b> conditional aggregation. A CASE expression inside SUM or COUNT turns rows into columns, and works in every database. Oracle also has a PIVOT clause.</p>`,post:`SELECT dept_id,
       SUM(CASE WHEN salary < 50000 THEN 1 ELSE 0 END)                  AS low,
       SUM(CASE WHEN salary BETWEEN 50000 AND 100000 THEN 1 ELSE 0 END) AS mid,
       SUM(CASE WHEN salary > 100000 THEN 1 ELSE 0 END)                 AS high
FROM Employee
GROUP BY dept_id;`},
{q:'20. Organisation hierarchy: every employee with their level',a:`<p><b>Think:</b> hierarchical data needs recursion. Oracle has <code>CONNECT BY</code>, and standard SQL uses a recursive CTE: an anchor row (the CEO, with no manager) UNION ALL a recursive step (employees whose manager is already in the result).</p>`,post:`-- Oracle
SELECT LEVEL AS lvl, LPAD(' ', 2 * (LEVEL - 1)) || name AS org_chart
FROM Employee
START WITH manager_id IS NULL
CONNECT BY PRIOR id = manager_id;

-- Standard recursive CTE (Oracle 11gR2+ omits the word RECURSIVE)
WITH chain (id, name, manager_id, lvl) AS (
  SELECT id, name, manager_id, 1 FROM Employee WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, e.manager_id, c.lvl + 1
  FROM Employee e JOIN chain c ON e.manager_id = c.id
)
SELECT * FROM chain ORDER BY lvl;`},
{q:'21. Customers who ordered in both 2023 and 2024',a:`<p><b>Think:</b> group per customer and count the distinct years among the two you want. INTERSECT also works.</p>`,post:`SELECT cust_id
FROM Orders
WHERE EXTRACT(YEAR FROM order_date) IN (2023, 2024)
GROUP BY cust_id
HAVING COUNT(DISTINCT EXTRACT(YEAR FROM order_date)) = 2;

-- or
SELECT cust_id FROM Orders WHERE EXTRACT(YEAR FROM order_date) = 2023
INTERSECT
SELECT cust_id FROM Orders WHERE EXTRACT(YEAR FROM order_date) = 2024;`},
{q:'22. Median salary per department',a:`<p><b>Think:</b> Oracle has <code>MEDIAN()</code> and the standard <code>PERCENTILE_CONT(0.5)</code>. Without them, rank the rows and pick the middle one or two.</p>`,post:`SELECT dept_id,
       MEDIAN(salary) AS median_salary,                                   -- Oracle
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) AS median_std  -- standard
FROM Employee
GROUP BY dept_id;`},
{q:'23. Find the gaps in an id sequence',a:`<p><b>Think:</b> compare each id with the next one. When the next id is more than 1 higher, there's a gap from id+1 to next−1.</p>`,post:`SELECT id + 1 AS gap_start, next_id - 1 AS gap_end
FROM (
  SELECT id, LEAD(id) OVER (ORDER BY id) AS next_id FROM Orders
)
WHERE next_id - id > 1;`},
{q:'24. Swap values with one UPDATE (m ↔ f)',a:`<p><b>Think:</b> a CASE expression inside UPDATE swaps the values in one statement, with no temporary value needed. All the right-hand sides are computed from the old row.</p>`,post:`UPDATE Salary
SET sex = CASE sex WHEN 'm' THEN 'f' ELSE 'm' END;`},
{q:'25. Upsert: insert if new, update if it exists (Oracle MERGE)',a:`<p><b>Think:</b> MERGE does an insert or update in one statement, which is common when loading data. MySQL uses INSERT … ON DUPLICATE KEY UPDATE, and PostgreSQL uses ON CONFLICT.</p>`,post:`MERGE INTO Employee t
USING (SELECT 101 AS id, 'Asha' AS name, 95000 AS salary FROM dual) s
ON (t.id = s.id)
WHEN MATCHED THEN
  UPDATE SET t.salary = s.salary
WHEN NOT MATCHED THEN
  INSERT (id, name, salary) VALUES (s.id, s.name, s.salary);`},
{q:'26. Join row-count quiz (a favourite on paper)',a:`<p>A has ids (1, 2, 3) and B has ids (2, 3, 4), joined on id:</p><ul><li>INNER JOIN: <b>2</b> rows (2, 3).</li><li>LEFT JOIN: <b>3</b> rows (1 is paired with NULL).</li><li>FULL OUTER JOIN: <b>4</b> rows (1, 2, 3, 4).</li><li>CROSS JOIN: 3 × 3 = <b>9</b> rows.</li></ul><p><b>Duplicates multiply:</b> if A = (1, 1, 2) and B = (1, 1, 3), the INNER JOIN on the value has 2 × 2 = <b>4</b> rows for value 1. This is a common source of silently wrong totals after a join.</p>`,post:`SELECT a.id AS a_id, b.id AS b_id
FROM A a
FULL OUTER JOIN B b ON a.id = b.id;   -- 4 rows: (1,NULL) (2,2) (3,3) (NULL,4)`}
];
