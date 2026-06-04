let entries =
JSON.parse(localStorage.getItem("uberEntries")) || [];

document.getElementById("date").value =
new Date().toISOString().split("T")[0];

function saveData() {
 localStorage.setItem(
  "uberEntries",
  JSON.stringify(entries)
 );

 renderTable();
 updateSummary();
}

function addEntry() {

 let date =
 document.getElementById("date").value;

 let earnings =
 Number(document.getElementById("earnings").value);

 let otherEarnings =
 Number(document.getElementById("otherEarnings").value);

 let fuel =
 Number(document.getElementById("fuel").value);

 let dailyExpense =
 Number(document.getElementById("dailyExpense").value);

 let otherExpense =
 Number(document.getElementById("otherExpense").value);

 let expenses =
 fuel + dailyExpense + otherExpense;

 let profit =
 earnings + otherEarnings - expenses;

 entries.push({
  date,
  earnings,
  otherEarnings,
  expenses,
  profit
 });

 saveData();

 document.getElementById("earnings").value="";
 document.getElementById("otherEarnings").value="";
 document.getElementById("fuel").value="";
 document.getElementById("dailyExpense").value="";
 document.getElementById("otherExpense").value="";
}

function profitClass(value){
 return value < 0 ? "profit-negative" : "profit-positive";
}

function getDailyTotals(){
 let byDate = {};

 entries.forEach(e=>{
  if(!byDate[e.date]){
   byDate[e.date] = { earnings: 0, expenses: 0 };
  }
  byDate[e.date].earnings +=
   e.earnings + (e.otherEarnings || 0);
  byDate[e.date].expenses += e.expenses;
 });

 Object.keys(byDate).forEach(date=>{
  let day = byDate[date];
  day.profit = day.earnings - day.expenses;
 });

 return byDate;
}

function getCumulativeProfitByIndex(){
 let byDate = {};
 let cumulative = {};

 entries.forEach((entry,index)=>{
  if(!byDate[entry.date]){
   byDate[entry.date] = 0;
  }
  let rowProfit =
   entry.earnings +
   (entry.otherEarnings || 0) -
   entry.expenses;
  byDate[entry.date] += rowProfit;
  cumulative[index] = byDate[entry.date];
 });

 return cumulative;
}

function deleteEntry(index){
 entries.splice(index,1);
 saveData();
}

function renderTable(){

 let tbody =
 document.getElementById("tableBody");

 tbody.innerHTML="";

 let cumulativeProfit = getCumulativeProfitByIndex();

 entries
 .map((entry,index)=>({ entry, index }))
 .sort((a,b)=>{
  let dateDiff =
   new Date(b.entry.date) - new Date(a.entry.date);
  if(dateDiff !== 0) return dateDiff;
  return a.index - b.index;
 })
 .forEach(({ entry, index })=>{

 let rowEarnings =
 entry.earnings + (entry.otherEarnings || 0);
 let runningProfit = cumulativeProfit[index];

 tbody.innerHTML += `
 <tr>
 <td>${entry.date}</td>
 <td>₹${rowEarnings}</td>
 <td>₹${entry.expenses}</td>
 <td class="${profitClass(runningProfit)}">₹${runningProfit}</td>
 <td>
 <button class="delete"
 onclick="deleteEntry(${index})">
 X
 </button>
 </td>
 </tr>
 `;
 });
}

function updateSummary(){

 let today = new Date();

 let todayStr =
 today.toISOString().split("T")[0];

 let weekProfit = 0;
 let monthProfit = 0;
 let todayProfit = 0;

 let dailyTotals = getDailyTotals();

 Object.entries(dailyTotals).forEach(([dateStr, day])=>{

 let d = new Date(dateStr);

 if(dateStr===todayStr)
 todayProfit = day.profit;

 let diff =
 (today-d)/(1000*60*60*24);

 if(diff>=0 && diff<=7)
 weekProfit += day.profit;

 if(
 d.getMonth()===today.getMonth() &&
 d.getFullYear()===today.getFullYear()
 ){
 monthProfit += day.profit;
 }

 });

 ["todayProfit","weeklyProfit","monthlyProfit"]
 .forEach((id, i)=>{
  let value = [todayProfit, weekProfit, monthProfit][i];
  let el = document.getElementById(id);
  el.innerText = "₹"+value;
  el.className = profitClass(value);
 });
}

function exportCSV() {

    let csv =
    "Date,Uber Earnings,Other Earnings,Total Earnings,Expenses,Profit\n";
   
    entries.forEach(entry => {
   
     let other = entry.otherEarnings || 0;
     let total = entry.earnings + other;
   
     csv +=
     `${entry.date},${entry.earnings},${other},${total},${entry.expenses},${entry.profit}\n`;
   
    });
   
    let blob = new Blob(
     [csv],
     { type: "text/csv;charset=utf-8;" }
    );
   
    let link =
    document.createElement("a");
   
    let url =
    URL.createObjectURL(blob);
   
    link.href = url;
   
    let today =
    new Date().toISOString().split("T")[0];
   
    link.download =
    `Uber_Backup_${today}.csv`;
   
    document.body.appendChild(link);
   
    link.click();
   
    document.body.removeChild(link);
   }

   
renderTable();
updateSummary();