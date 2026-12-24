'use strict';

//-------//
// The Rules //
//-------//

const HAND_SIZE = 7;   // Cats each house starts with
const BOX_SIZE = 7;    // The cat that makes this many bursts the box
const MOST_STUCK = 9;  // The most cats that can follow you into your next game

const cats = {
     moods: ["happy", "neutral", "angery", "sleeping"],
     colors: ["pink", "orange", "golden", "green", "blue", "purple", "soot", "biscuits", "ghost"],

     // How to describe each color out loud (for screen readers)
     colorWords: {
          pink: "pink", orange: "orange", golden: "golden", green: "green", blue: "blue",
          purple: "purple", soot: "black", biscuits: "beige", ghost: "ghost"
     },

     // Every cat gets a silly name!
     names: {
          pink: ["Princess Jellybean", "Rosie Toes", "Madame Blush", "Bubblegum", "Strawberry Moo", "Pinky Promise"],
          orange: ["Cheeto", "Marmalade", "Sir Pounce", "Clementine", "Nacho", "Pumpkin Spice"],
          golden: ["Butterbean", "Honeybun", "Nugget", "Sunny Side Up", "Captain Custard", "Goldie Paws"],
          green: ["Pickle", "Mossy", "Kiwi", "Professor Sprout", "Guacamole", "Pistachio"],
          blue: ["Blueberry", "Stormy", "Duchess Drizzle", "Puddle", "Bluebell", "Moon Pie"],
          purple: ["Plum", "Grape Soda", "Lady Lavender", "Wizard", "Jelly Jam", "Violet Beans"],
          soot: ["Midnight Snack", "Licorice", "Inky", "Shadow Biscuit", "Espresso", "Count Fluffula"],
          biscuits: ["Sir Biscuits", "Crumpet", "Oatmeal", "Shortbread", "Toast", "Chai Latte"],
          ghost: ["Boo", "Casper Whiskers", "Spooky Noodle", "Misty", "Phantom Floof", "Wisp"]
     }
};

// What each mood says when it refuses to go in the box
const refusals = {
     happy: ["hehe, nope!", "catch me!", "teehee!"],
     neutral: ["...no.", "meh.", "pass."],
     angery: ["HISS!", "how DARE you", "NO!"],
     sleeping: ["zzz... no.", "five more minutes", "*yawn*"]
};

// What the nosy neighbor says
const neighborLines = {
     played: ["hehe, one less!", "bye bye, kitty!", "in you go!"],
     drew: ["ugh, another one?!", "where do they keep coming from?", "not again..."],
     gloat: ["almost done over here~", "I can see my floor again!", "the shelter loves me"],
     panic: ["oh no oh no oh no", "slow down over there!", "that's not fair!"],
     burstOnMe: ["MY CLEAN FLOORS!", "they're in my curtains!", "noooo, take them back!"],
     burstOnYou: ["oopsie! all yours!", "special delivery!", "they like your house better"]
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const other = (who) => (who === "player" ? "neighbor" : "player");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A cat goes in the box if it matches the top cat's color or mood.
// Ghost cats are wild: they fit on anything, and anything fits on them.
// An empty box takes any cat at all.
const fits = (cat, topCat) => {
     if (!topCat) return true;
     if (cat.color === "ghost" || topCat.color === "ghost") return true;
     return cat.color === topCat.color || cat.mood === topCat.mood;
};

// The neighbor saves their ghost cats for when nothing else fits
const chooseNeighborCat = (hand, topCat) => {
     const willing = hand.filter((cat) => fits(cat, topCat));
     return willing.find((cat) => cat.color !== "ghost") || willing[0] || null;
};

//-------//
// The Game //
//-------//

const game = {
     // Everything about the game in progress lives in here
     state: null,
     // True while cats are moving, so nobody can sneak in extra turns
     busy: false,

     // Make a new cat!
     makeNewCat() {
          const color = pick(cats.colors);
          const mood = pick(cats.moods);
          const state = game.state;
          // Find a name nobody in this game has yet
          const free = cats.names[color].filter((name) => !state.usedNames.includes(name));
          const name = free.length ? pick(free) : pick(cats.names[color]) + " Jr.";
          state.usedNames.push(name);
          state.nextId += 1;
          return { id: state.nextId, color, mood, name };
     },

     // Start fresh: fill both houses. The box starts empty, so any cat can go first.
     newGame() {
          game.state = {
               player: [],
               neighbor: [],
               catBox: [],
               // The cats each side has sent to the shelter
               rehomed: { player: [], neighbor: [] },
               turn: "player",
               winner: null,
               usedNames: [],
               nextId: 0
          };
          // If you lost last time, the cats you got stuck with are still in your house!
          const stuck = memory.read("stuck", []).slice(0, MOST_STUCK);
          stuck.forEach((cat) => {
               if (!cats.colors.includes(cat.color) || !cats.moods.includes(cat.mood)) return;
               game.state.nextId += 1;
               const name = String(cat.name).slice(0, 40);
               game.state.usedNames.push(name);
               game.state.player.push({ id: game.state.nextId, color: cat.color, mood: cat.mood, name });
          });
          const stayed = game.state.player.length;
          for (let i = 0; i < HAND_SIZE; i++) {
               game.state.neighbor.push(game.makeNewCat());
               if (game.state.player.length < HAND_SIZE) game.state.player.push(game.makeNewCat());
          }
          game.busy = false;
          view.setWaiting(false);
          view.renderAll();
          if (stayed === 1) {
               view.narrate(`Your turn! ${game.state.player[0].name} is still here from last time. Any cat can go in the empty box first.`);
          } else if (stayed > 1) {
               view.narrate(`Your turn! ${game.state.player[0].name} and ${stayed - 1} more are still here from last time. Any cat can go in the empty box first.`);
          } else {
               view.narrate("Your turn! The box is empty, so any cat can go in first.");
          }
          view.neighborFace("calm");
     },

     topCat() {
          const box = game.state.catBox;
          return box[box.length - 1] || null;
     },

     // Player clicks one of their cats
     async checkForMatch(cat, catElement) {
          if (game.busy || game.state.turn !== "player" || game.state.winner) return;
          sound.wake();

          if (!fits(cat, game.topCat())) {
               view.refuse(cat, catElement);
               return;
          }

          game.busy = true;
          view.setWaiting(true);
          await game.putCatInBox("player", cat, catElement.getBoundingClientRect());
          if (!game.state.winner) await game.cpuTurn();
          game.busy = false;
          view.setWaiting(false);
     },

     // Player takes in another cat instead of playing one. That's their turn!
     async clickPass() {
          if (game.busy || game.state.turn !== "player" || game.state.winner) return;
          sound.wake();
          game.busy = true;
          view.setWaiting(true);

          const cat = game.makeNewCat();
          game.state.player.push(cat);
          view.renderAll();
          view.welcome(cat);
          view.narrate(`${cat.name} moved in with you!`);
          sound.meow();

          await game.cpuTurn();
          game.busy = false;
          view.setWaiting(false);
     },

     // Move a cat from a house into the box, then see what that caused
     async putCatInBox(who, cat, fromRect) {
          const state = game.state;
          state[who] = state[who].filter((houseCat) => houseCat.id !== cat.id);
          cat.placedBy = who;
          state.catBox.push(cat);
          state.rehomed[who].push(cat);

          view.renderAll();
          await view.hopIntoBox(fromRect);
          sound.purr();

          // An empty house wins!
          if (state[who].length === 0) {
               game.endGame(who);
               return;
          }

          if (state.catBox.length >= BOX_SIZE) await game.burstBox(who);
     },

     // The box is stuffed! A few cats tumble out into the OTHER house,
     // the rest ride off to the shelter, and a fresh box arrives.
     async burstBox(placer) {
          const state = game.state;
          const victim = other(placer);
          const howMany = 2 + Math.floor(Math.random() * 2);

          view.narrate("The box is stuffed! It's bursting!");
          await view.shakeBox();
          const boxRect = view.boxRect();

          const tumblers = [];
          for (let i = 0; i < howMany; i++) {
               const index = Math.floor(Math.random() * state.catBox.length);
               tumblers.push(state.catBox.splice(index, 1)[0]);
          }
          tumblers.forEach((cat) => {
               // A cat that tumbled out didn't get rehomed after all
               if (cat.placedBy) {
                    state.rehomed[cat.placedBy] = state.rehomed[cat.placedBy].filter((homed) => homed.id !== cat.id);
               }
               delete cat.placedBy;
               state[victim].push(cat);
          });
          // Everyone still in the box goes to the shelter
          state.catBox = [];

          view.renderAll();
          sound.burst();
          const names = tumblers.map((cat) => cat.name).join(" and ");
          if (victim === "player") {
               view.narrate(`${names} tumbled into YOUR house! A fresh box arrived, and any cat fits in it.`);
               view.neighborSays("burstOnYou", "gloat");
          } else {
               view.narrate(`${names} tumbled into the neighbor's house! A fresh box arrived, and any cat fits in it.`);
               view.neighborSays("burstOnMe", "panic");
          }
          await view.tumbleOut(tumblers, victim, boxRect);
     },

     // The neighbor picks a willing cat and puts it in the box,
     // or takes in another cat if none of theirs fit
     async cpuTurn() {
          const state = game.state;
          state.turn = "neighbor";
          await wait(1100);

          const choice = chooseNeighborCat(state.neighbor, game.topCat());
          if (choice) {
               const fromRect = view.windowRect(choice);
               await game.putCatInBox("neighbor", choice, fromRect);
               if (state.winner) return;
               if (state.catBox.length) {
                    view.narrate(`The neighbor popped ${choice.name} in the box. Your turn!`);
                    view.neighborMood("played");
               }
          } else {
               const cat = game.makeNewCat();
               state.neighbor.push(cat);
               view.renderAll();
               view.narrate("None of the neighbor's cats would go in, so another cat moved in with them. Your turn!");
               view.neighborSays("drew", "panic");
               sound.meow();
          }
          state.turn = "player";
     },

     // Trigger the end of game result screen
     endGame(winner) {
          game.state.winner = winner;
          // Lose, and you're stuck with your cats: they'll be in your house next game.
          // Win, and your house starts fresh.
          const stuck = winner === "player" ? [] : game.state.player.map(({ color, mood, name }) => ({ color, mood, name }));
          memory.write("stuck", stuck);
          if (winner === "player") {
               view.showWin();
          } else {
               view.showLoss();
          }
     }
};

//-------//
// What You See //
//-------//

const $ = (selector) => document.querySelector(selector);

const view = {
     speechTimer: null,

     // Build a cat for the page. Cats in your house are buttons you can press.
     makeCatElement(cat, asButton) {
          const element = document.createElement(asButton ? "button" : "span");
          if (asButton) element.type = "button";
          element.className = `${cat.color} ${cat.mood} cat`;
          element.dataset.id = cat.id;
          const colorWord = cat.color === "ghost" ? "ghost cat, fits anywhere" : `${cats.colorWords[cat.color]} cat`;
          element.setAttribute("aria-label", `${cat.name}, a ${cat.mood === "angery" ? "angry" : cat.mood} ${colorWord}`);
          if (!asButton) element.setAttribute("role", "img");
          const tag = document.createElement("span");
          tag.className = "nameTag";
          tag.textContent = cat.name;
          element.appendChild(tag);
          return element;
     },

     renderAll() {
          view.renderHouse();
          view.renderNeighbor();
          view.renderBox();
          view.renderTallies();
          view.fitEverything();
     },

     // Your cats
     renderHouse() {
          const house = $("#house");
          house.replaceChildren(...game.state.player.map((cat) => {
               const element = view.makeCatElement(cat, true);
               element.addEventListener("click", () => game.checkForMatch(cat, element));
               return element;
          }));
     },

     // The neighbor's cats hide behind their windows
     renderNeighbor() {
          $("#cpuContainer").replaceChildren(...game.state.neighbor.map((cat) => {
               const windowElement = document.createElement("div");
               windowElement.className = "window";
               windowElement.dataset.id = cat.id;
               const shadow = document.createElement("div");
               shadow.className = "shadowCat";
               windowElement.appendChild(shadow);
               return windowElement;
          }));
     },

     // The box shows the cat on top, and wobbles more as it fills
     renderBox() {
          const count = game.state.catBox.length;
          const topCat = game.topCat();
          const holder = $("#boxCat");
          holder.replaceChildren();
          if (topCat) {
               const element = view.makeCatElement(topCat, false);
               element.querySelector(".nameTag").classList.add("always");
               holder.appendChild(element);
          }
          $("#box").dataset.full = count;
          $("#boxCount").textContent = count
               ? `kittens in the box: ${count} of ${BOX_SIZE}`
               : "an empty box! any cat fits";
     },

     renderTallies() {
          const state = game.state;
          const kittens = (number) => (number === 1 ? "1 kitten" : `${number} kittens`);
          $("#neighborTally").textContent = `${kittens(state.neighbor.length)} inside · ${state.rehomed.neighbor.length} rehomed`;
          $("#playerTally").textContent = `${kittens(state.player.length)} inside · ${state.rehomed.player.length} rehomed`;
     },

     // Shrink the cats and windows as the houses fill up, so nothing runs off the screen
     fitEverything() {
          const fit = (container, count, biggest, smallest, tallest, spread, heightPerItem) => {
               const width = container.clientWidth;
               let best = 0;
               for (let rows = 1; rows <= 4; rows++) {
                    const perRow = Math.ceil(Math.max(count, 1) / rows);
                    const size = Math.min(biggest, width / (perRow * spread), tallest / (rows * heightPerItem));
                    if (size > best) best = size;
               }
               return Math.max(Math.floor(best), smallest);
          };
          const house = $("#house");
          house.style.setProperty("--cat", fit({ clientWidth: house.clientWidth * 0.94 }, game.state.player.length, 96, 30, house.clientHeight - 12, 0.9, 0.9) + "px");
          const windows = $("#cpuContainer");
          windows.style.setProperty("--win", fit(windows, game.state.neighbor.length, 58, 18, windows.clientHeight, 1.24, 1.3) + "px");
     },

     setWaiting(isWaiting) {
          $("#house").classList.toggle("waiting", isWaiting);
          $("#pass").disabled = isWaiting;
     },

     narrate(text) {
          $("#narration").textContent = text;
     },

     boxRect() {
          return $("#boxCat").getBoundingClientRect();
     },

     windowRect(cat) {
          const windowElement = $(`#cpuContainer [data-id="${cat.id}"]`);
          return (windowElement || $("#cpuContainer")).getBoundingClientRect();
     },

     // Slide an element from where it used to be to where it is now
     flyFrom(element, fromRect, options = {}) {
          if (!element || !element.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
          const toRect = element.getBoundingClientRect();
          const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
          const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
          const scale = Math.max(fromRect.width / toRect.width, 0.3);
          const spin = options.spin || 0;
          const animation = element.animate([
               { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${spin}deg)` },
               { transform: "translate(0, 0) scale(1) rotate(0deg)" }
          ], { duration: options.duration || 480, delay: options.delay || 0, easing: "cubic-bezier(0.3, 1.3, 0.5, 1)", fill: "backwards" });
          return animation.finished.catch(() => {});
     },

     // The cat that was just played hops from its house into the box
     async hopIntoBox(fromRect) {
          const element = $("#boxCat .cat");
          await view.flyFrom(element, fromRect);
          if (element) element.classList.add("boing");
     },

     shakeBox() {
          const box = $("#box");
          box.classList.add("bursting");
          return wait(650).then(() => box.classList.remove("bursting"));
     },

     // Cats fly out of the burst box into a house
     tumbleOut(tumblers, victim, boxRect) {
          const container = victim === "player" ? "#house" : "#cpuContainer";
          return Promise.all(tumblers.map((cat, index) => {
               const element = $(`${container} [data-id="${cat.id}"]`);
               return view.flyFrom(element, boxRect, { spin: index % 2 ? 300 : -300, duration: 750, delay: index * 120 });
          }));
     },

     // A new cat bounces in
     welcome(cat) {
          const element = $(`#house [data-id="${cat.id}"]`);
          if (element) element.classList.add("rubberband");
     },

     // Every mood says no in its own way
     refuse(cat, element) {
          if (element.classList.contains("refusing")) return;
          const says = document.createElement("span");
          says.className = "catSays";
          says.textContent = pick(refusals[cat.mood]);
          element.classList.add("refusing", `refuse-${cat.mood}`);
          element.appendChild(says);
          sound.refuse(cat.mood);
          view.narrate(`${cat.name} won't go in! Try a cat that matches the top cat's color or mood.`);
          setTimeout(() => {
               element.classList.remove("refusing", `refuse-${cat.mood}`);
               says.remove();
          }, 1250);
     },

     neighborFace(face) {
          $("#peeker").dataset.face = face;
     },

     // The nosy neighbor pipes up
     neighborSays(kind, face) {
          const bubble = $("#neighborSays");
          bubble.textContent = pick(neighborLines[kind]);
          bubble.hidden = false;
          view.neighborFace(face);
          clearTimeout(view.speechTimer);
          view.speechTimer = setTimeout(() => {
               bubble.hidden = true;
               view.neighborFace("calm");
          }, 2600);
     },

     // After the neighbor plays a cat, they gloat or panic depending on the race
     neighborMood(kind) {
          const state = game.state;
          if (state.player.length <= 2 && state.player.length < state.neighbor.length) {
               view.neighborSays("panic", "panic");
          } else if (state.neighbor.length <= 2) {
               view.neighborSays("gloat", "gloat");
          } else if (Math.random() < 0.4) {
               view.neighborSays(kind, "gloat");
          }
     },

     // You win! Every cat you rehomed marches by with its name
     showWin() {
          const homed = game.state.rehomed.player;
          const line = document.createElement("div");
          line.className = "paradeLine";
          line.style.setProperty("--march-time", `${Math.max(9, homed.length * 1.6)}s`);
          homed.forEach((cat) => {
               const element = view.makeCatElement(cat, false);
               element.querySelector(".nameTag").classList.add("always");
               line.appendChild(element);
          });
          $("#parade").replaceChildren(line);

          const total = memory.addRehomed(homed.length);
          const kittens = homed.length === 1 ? "1 kitten" : `${homed.length} kittens`;
          $("#winTally").innerHTML = total > homed.length
               ? `You rehomed <strong>${kittens}</strong> this game, and <strong>${total} kittens</strong> across all your games!`
               : `You rehomed <strong>${kittens}</strong> this game!`;
          sound.win();
          $("#winScreen").showModal();
     },

     // The neighbor wins, and you're stuck with your cats forever
     showLoss() {
          const stuck = game.state.player;
          $("#stuck").replaceChildren(...stuck.map((cat) => {
               const element = view.makeCatElement(cat, false);
               element.querySelector(".nameTag").classList.add("always");
               return element;
          }));
          const stuckWith = stuck.length === 1 ? "this cat" : `these ${stuck.length} cats`;
          $("#loseTally").innerHTML = `Now you're stuck with <strong>${stuckWith}</strong> forever! Tragic?`;
          sound.lose();
          $("#loseScreen").showModal();
     }
};

//-------//
// Remembering Things //
//-------//

// Saved on this device only. If the browser says no, the game still plays.
const memory = {
     // A backup for this visit, in case the browser won't save anything
     forNow: {},
     read(key, fallback) {
          try {
               const value = localStorage.getItem(`stubbornKittens.${key}`);
               if (value !== null) return JSON.parse(value);
          } catch (error) {
               // Fall through to the backup
          }
          return key in memory.forNow ? memory.forNow[key] : fallback;
     },
     write(key, value) {
          memory.forNow[key] = value;
          try {
               localStorage.setItem(`stubbornKittens.${key}`, JSON.stringify(value));
          } catch (error) {
               // No saving here, and that's okay
          }
     },
     addRehomed(count) {
          const total = memory.read("rehomed", 0) + count;
          memory.write("rehomed", total);
          return total;
     }
};

//-------//
// Purrs and Meows //
//-------//

// Every sound is made right here in the browser, so there are no sound files to load
const sound = {
     on: memory.read("sound", true),
     context: null,

     // Browsers only allow sound after a click, so this runs on the first one
     wake() {
          if (!sound.on) return null;
          try {
               if (!sound.context) {
                    const AudioContext = window.AudioContext || window.webkitAudioContext;
                    sound.context = new AudioContext();
               }
               if (sound.context.state === "suspended") sound.context.resume();
          } catch (error) {
               sound.context = null;
          }
          return sound.context;
     },

     // One sliding note. Most of the sounds are built out of these.
     note({ from, to, via, length = 0.3, delay = 0, type = "sine", volume = 0.2, filter }) {
          const context = sound.wake();
          if (!context) return;
          const start = context.currentTime + delay;
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = type;
          oscillator.frequency.setValueAtTime(from, start);
          if (via) oscillator.frequency.linearRampToValueAtTime(via, start + length * 0.35);
          oscillator.frequency.linearRampToValueAtTime(to || from, start + length);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.04, length / 3));
          gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
          let last = oscillator;
          if (filter) {
               const bandpass = context.createBiquadFilter();
               bandpass.type = "bandpass";
               bandpass.frequency.value = filter;
               bandpass.Q.value = 3;
               last.connect(bandpass);
               last = bandpass;
          }
          last.connect(gain).connect(context.destination);
          oscillator.start(start);
          oscillator.stop(start + length + 0.05);
     },

     // A burst of hissy static
     noise({ length = 0.4, delay = 0, volume = 0.2, pitch = 3000 }) {
          const context = sound.wake();
          if (!context) return;
          const start = context.currentTime + delay;
          const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
          const samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
          const source = context.createBufferSource();
          source.buffer = buffer;
          const highpass = context.createBiquadFilter();
          highpass.type = "highpass";
          highpass.frequency.value = pitch;
          const gain = context.createGain();
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(volume, start + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
          source.connect(highpass).connect(gain).connect(context.destination);
          source.start(start);
     },

     meow(delay = 0) {
          const pitch = 480 + Math.random() * 260;
          sound.note({ from: pitch, via: pitch * 1.55, to: pitch * 0.85, length: 0.42, delay, type: "sawtooth", volume: 0.16, filter: 1400 });
     },

     // A little "mrrp!" pop when a cat settles into the box
     purr() {
          sound.note({ from: 440, to: 880, length: 0.16, volume: 0.16 });
     },

     refuse(mood) {
          if (mood === "angery") {
               sound.noise({ length: 0.5, volume: 0.22 });
          } else if (mood === "sleeping") {
               sound.note({ from: 260, to: 120, length: 0.7, volume: 0.16 });
          } else if (mood === "happy") {
               [0, 1, 2, 3].forEach((i) => sound.note({ from: i % 2 ? 1250 : 1000, length: 0.08, delay: i * 0.09, volume: 0.12 }));
          } else {
               sound.note({ from: 330, to: 250, length: 0.28, type: "sawtooth", volume: 0.12, filter: 900 });
          }
     },

     burst() {
          sound.noise({ length: 0.35, volume: 0.25, pitch: 500 });
          sound.meow(0.1);
          sound.meow(0.28);
          sound.meow(0.45);
     },

     win() {
          [523, 659, 784, 1047, 1319].forEach((pitch, i) => sound.note({ from: pitch, length: 0.3, delay: i * 0.13, type: "triangle", volume: 0.2 }));
          sound.meow(0.8);
     },

     lose() {
          [392, 370, 349, 262].forEach((pitch, i) => sound.note({ from: pitch, to: pitch * 0.94, length: 0.4, delay: i * 0.3, type: "triangle", volume: 0.18 }));
     },

     toggle() {
          sound.on = !sound.on;
          memory.write("sound", sound.on);
          sound.showButton();
          if (sound.on) sound.meow();
     },

     showButton() {
          const button = $("#soundButton");
          button.textContent = sound.on ? "sound on" : "sound off";
          button.setAttribute("aria-pressed", String(sound.on));
     }
};

//-------//
// How to Play //
//-------//

const howToPlay = {
     cardCount: 0,

     setUp() {
          const cards = $("#cards");
          const dots = $("#cardDots");
          howToPlay.cardCount = cards.children.length;
          for (let i = 0; i < howToPlay.cardCount; i++) dots.appendChild(document.createElement("i"));

          $("#cardPrev").addEventListener("click", () => howToPlay.goTo(howToPlay.current() - 1));
          $("#cardNext").addEventListener("click", () => howToPlay.goTo(howToPlay.current() + 1));
          cards.addEventListener("scroll", howToPlay.showProgress);
          cards.addEventListener("keydown", (event) => {
               if (event.key === "ArrowRight") howToPlay.goTo(howToPlay.current() + 1);
               if (event.key === "ArrowLeft") howToPlay.goTo(howToPlay.current() - 1);
          });
          $("#howDone").addEventListener("click", () => {
               $("#howScreen").close();
               // If they came from the welcome screen, go straight into the game
               if ($("#startScreen").open) $("#startScreen").close();
          });
     },

     open() {
          sound.wake();
          $("#howScreen").showModal();
          $("#cards").scrollTo({ left: 0 });
          howToPlay.showProgress();
     },

     current() {
          const cards = $("#cards");
          return Math.round(cards.scrollLeft / (cards.scrollWidth / howToPlay.cardCount));
     },

     goTo(index) {
          const cards = $("#cards");
          const card = cards.children[Math.max(0, Math.min(index, howToPlay.cardCount - 1))];
          cards.scrollTo({ left: card.offsetLeft - cards.offsetLeft - 4, behavior: "smooth" });
     },

     showProgress() {
          const here = howToPlay.current();
          [...$("#cardDots").children].forEach((dot, i) => dot.classList.toggle("here", i === here));
          $("#cardPrev").disabled = here === 0;
          $("#cardNext").disabled = here === howToPlay.cardCount - 1;
     }
};

//-------//
// Start Game //
//-------//

const buildBoard = () => {
     howToPlay.setUp();
     sound.showButton();

     $("#startButton").addEventListener("click", () => {
          sound.wake();
          $("#startScreen").close();
     });
     // Clicking the title brings the welcome screen back
     $("#titleButton").addEventListener("click", () => {
          if (!document.querySelector("dialog[open]")) $("#startScreen").showModal();
     });
     $("#startHowButton").addEventListener("click", howToPlay.open);
     $("#howButton").addEventListener("click", howToPlay.open);
     document.querySelectorAll(".aboutButton").forEach((button) => {
          button.addEventListener("click", () => $("#aboutScreen").showModal());
     });
     $("#aboutDone").addEventListener("click", () => $("#aboutScreen").close());
     $("#soundButton").addEventListener("click", sound.toggle);
     $("#pass").addEventListener("click", game.clickPass);
     document.querySelectorAll(".playAgain").forEach((button) => {
          button.addEventListener("click", () => {
               $("#winScreen").close();
               $("#loseScreen").close();
               game.newGame();
          });
     });
     // The welcome, win, and lose screens need a button press, not the Escape key
     ["#startScreen", "#winScreen", "#loseScreen"].forEach((selector) => {
          $(selector).addEventListener("cancel", (event) => event.preventDefault());
     });
     window.addEventListener("resize", () => game.state && view.fitEverything());

     game.newGame();
     $("#startScreen").showModal();
};

buildBoard();
