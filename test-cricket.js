async function testCricbuzz() {
  console.log("Testing Cricbuzz Matches...");
  try {
    const response = await fetch('https://cricbuzz-cricket.p.rapidapi.com/matches/v1/recent', {
      headers: {
        'x-rapidapi-key': '555e6fae98msh51f85fb2f82f875p1efa67jsnc0c6e1c35d07',
        'x-rapidapi-host': 'cricbuzz-cricket.p.rapidapi.com'
      }
    });
    if (!response.ok) throw new Error('HTTP error ' + response.status);
    const data = await response.json();
    console.log("Cricbuzz Matches Success, keys:", Object.keys(data));
  } catch(e) {
    console.log("Cricbuzz Matches error:", e.message);
  }
}

async function testFreeDataMatches() {
  console.log("Testing Free Data live...");
  const endpoints = ['/matches', '/live-scores'];
  for (let ep of endpoints) {
    try {
      const response = await fetch('https://cricket-api-free-data.p.rapidapi.com' + ep, {
        headers: {
          'x-rapidapi-key': '555e6fae98msh51f85fb2f82f875p1efa67jsnc0c6e1c35d07',
          'x-rapidapi-host': 'cricket-api-free-data.p.rapidapi.com'
        }
      });
      if (!response.ok) throw new Error('HTTP error ' + response.status);
      const data = await response.json();
      console.log("Free Data", ep, "Success, keys:", Object.keys(data));
    } catch(e) {
      console.log("Free Data", ep, "error:", e.message);
    }
  }
}

async function run() {
  await testCricbuzz();
  await testFreeDataMatches();
}
run();
