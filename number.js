import readline from "readline";

const rl = readline.createInterface({
   input: process.stdin,
   output: process.stdout
});

function guessNumber(low, high, attempts = 0) {
   let mid = Math.floor((low + high) / 2);
   attempts++;

   rl.question(`Is your number ${mid}? (higher/lower/correct): `, (answer) => {
      if (answer === "correct") {
         console.log(`🎉 Found your number ${mid} in ${attempts} attempts!`);
         rl.close();
      } else if (answer === "higher") {
         guessNumber(mid + 1, high, attempts);
      } else if (answer === "lower") {
         guessNumber(low, mid - 1, attempts);
      } else {
         console.log("❌ Please type: higher, lower, or correct");
         guessNumber(low, high, attempts - 1);
      }
   });
}

// Start the game
guessNumber(1, 100);