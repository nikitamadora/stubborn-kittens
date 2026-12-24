# stubborn kittens
## A Delightful Single Player v A.I. JavaScript Game
### Version 2.0
#### Alternative title for v1.0: foster frenzy
<hr>

### WHAT'S NEW IN VERSION 2.0 (December 2026)
     - **A cozy, colorful home for the cats**, with the neighbor's house up top, the shelter's 
          box in the yard, and your house at the bottom. It fits on a phone now, too!
     - **How to play flash cards**, one step per card.
     - **Fair turns.** No more sneaking in extra cats by clicking quickly.
     - **Every mood is stubborn in its own way.** Sleeping cats yawn and roll over, angery cats 
          hiss and puff up, happy cats wiggle away giggling, and neutral cats look the other way.
     - **Ghost cats are wild!** They float into the box on top of any cat.
     - **The box bursts!** It holds 7 cats. Whoever squeezes in the 7th sends a few cats tumbling 
          into the other house, and a fresh box arrives.
     - **Every cat has a silly name**, and the cats you rehome march in an adoption parade when you win.
     - **A nosy neighbor** who hides their cats behind the windows, then gloats or panics as the race goes.
     - **Purrs and meows**, made in the browser, with a mute button.
     - "moar kittens", kitten counters, and "if they fits..." on the box, straight from the 2020 wireframe.
     - A win screen, a lose screen, and a replay button.

### LIVE WEBSITE
[stubborn kittens](https://nikitamadora.github.io/stubborn-kittens/ "stubborn kittens Homepage")
     
     
### WHAT IS THIS PROJECT?
     This is a joyful game of whimsy, built with pure, unadulterated vanilla JavaScript, 
     HTML, and CSS. It was created as a solo project by Nikita Madora (me!).

#### What is the Object?
     Simple! To empty your house of cats into the box before it heads to the foster agency, 
     where there are hundreds of applicants preregistered to lovingly adopt all of these cats that keep 
     flooding your home. But watch out! Your neighbor's house is getting flooded, too, and if they empty 
     theirs before you, there won't be any room left for yours!

     The cats are stubborn, though! They will only go into the box if they either match the **breed** of 
     the cat most recently placed in the box, or if they're in the same **mood** as the previous cat.

     It makes sense.
![shipit](https://github.com/nikitamadora/stubborn-kittens/blob/master/assets/shipit.png)

### WHY DID I MAKE IT?
     This project was built so that I could learn by doing! After learning some of 
     the fundamentals of HTML, CSS, and JavaScript, building this game was a way for me to bridge 
     my understanding of the three, and get to know the languages through a realistic application. 
     
     The challenge was to complete it in under five days, shipping a usable, 
     aesthetically pleasant UI with AI logic.

     stubborn kittens started as a copycat of the popular card game UNO, but it quickly evolved into 
     something more whimsical. I was excited by the differences between the physical game UNO 
     and the virtual world of code, and as I was not limited to physical playing cards, 
     I let my imagination have a bit of fun!

### USER STORIES


     i.        The user opens the game in their browser.

     ii.       The game deals seven cats to the player, which are visible at the bottom of the screen, 
                    and places a [randomly generated] cat immediately into the box. The user compares 
                    their cats against the one at the top of the box, looking for match against the 
                    cat's **color** (pink, orange, goldenrod, green, blue, purple, biscuit, gray, or soot), 
                    or the cat's **mood** (happy, angry, neutral, or sleeping).

     iii.      When the user clicks an cat that doesn't match, it shakes, then bounces back (happily). 
                    The user then either selects an applicable cat, or else takes a new cat home by 
                    clicking the "draw" button.

     iv.       When the user clicks a cat that matches, the cat enters the box and bounces (happily). 
                    This triggers the computer's turn.

     v.        The user waits for the computer (neighbor) to select a cat. If the computer has 
                    no valid (willing) cat, the computer is dealt a new cat.

     vi.       After the computer takes a turn, the user and computer trade turns.

     vii.      As the user selects their last remaining cat to put in the box, the game ends, with a 
                    message popping up that reads "You win!"

     xii.      When the user loses to the computer, because the computer shipped all their cats first, 
                    the game screen fades and darkens, and a boxed message pops up that reads "Computer wins!"


### TECHNOLOGIES USED

     This project was created with:
          - HTML
          - CSS
          - Vanilla JavaScript
          - Photoshop
          - Procreate
          
          And a special shout-out to **GoodNotes** for their wonderfully intuitive UI, smooth, 
          and delightful note-taking app for iPad.


### APPROACH TAKEN
#### To build this game, I took the following steps:
          - Good old fashioned brainstorming!
          - Wireframing
          - Writing up user stories
          - Breaking down user stories into digestible, programmable steps.. 
               sometimes without panicking (This was my greatest challenge, and also
               my favorite win)
          - Pseudocoding
          - Coding and testing in small pieces, then building on those pieces
          - Obsessively Committing
          - Equally obsessive Googling
          - Drinking loads of coffee, but also sleeping
          - Squishing lots of digital cats

#### Function First
     I approached the project with a <em>function first</em> mindset. I believe that, 
     though design is fundamentally important, it doesn't matter how pretty an app is 
     if it doesn't work. As such, I let the game look terrible until the functionality was 
     sound, and then I put the graphics together during a polishing process on the last day. 
     The result is a cute, playable game!
     
#### JS/Dom Manipulation == Priority
     I also wanted to use as much JavaScript as possible, so I built out the game board and many of the page elements through the DOM. A lot of the original code is redundant, but my focus was on making it functional before I go back and refactor it to be cleaner and easier to scale or maintain.

#### Challenges and Triumphs
##### Challenges First!
     - Whiteboarding: Laying out the bones of the project proved more challenging 
          than I expected. Once I figured out how to lay it out, though, it 
          started to move fairly quickly. 
     - Organization: My functions felt verbose and disorganized. Gaining momentum in 
          writing them was tough, **because I kept getting hung up on organization.** 
          ie. using classes vs. objects, etc.
     - CSS is harder than it looks

##### Triumphs!
     - Scope! Time Management! I kept my MVP reasonable, so had time for lots of stretch goals,
          and to add complexity over time without getting daunted by the scope my MVP.
     - Troubleshooting issues felt intuitive, which was also surprising. I was often able to find
          solutions fairly quickly, and I learned a ton about built-in functionality of each
          language.
     - Building a modal is easier than I thought
     - Animations! I managed to get animations in, and quicker than I thought I could!
     - 


### INSTALLATION INSTRUCTIONS
     Simply open the link in any modern browser! No special installation is required.


### UNSOLVED/KNOWN ISSUES
     All three known issues from version 1.0 were solved in version 2.0:
     - ~~The **end game alert is rudimentary.**~~
     - ~~**Users can currently play an unlimited amount of cats** in the span of one turn 
          if they click quickly enough.~~
     - ~~The computer's hand shows!~~ The neighbor's cats now hide behind their windows.

### FUTURE RELEASE FEATURES
     - **Rework of core game functionality.** Rather than have a computer's hand at all, 
          there will be a timer, or an event triggered by the user, that will push a 
          random number of cats from the box back into the user's house. 
     - Tooltip for how to play
     - A replay button
     - Graphic for the player's house (maybe)
     - Cleaner functions! Refactored code!



### OTHER COMPONENTS PREVIOUSLY INDICATED (if applicable)
Not applicable.

### WIREFRAMES
#### Wireframe for the stubborn cats Rebrand
![sc wireframe](https://github.com/nikitamadora/stubborn-kittens/blob/master/assets/stubborn-kittens-wireframe-6.jpg)

#### Original Wireframe
The concept started as an UNO copycat, and then, because cards don't thrill me, I changed the subject matter to squishy cats.
![og wireframe](https://github.com/nikitamadora/stubborn-kittens/blob/master/assets/uno-wireframe.jpg)
