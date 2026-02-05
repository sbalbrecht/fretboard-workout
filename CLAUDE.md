All of the documentation for fretboard.js is in this link:
https://moonwave99.github.io/fretboard.js/documentation-fretboard.html

Here is example code of event handling -- placing a note on the fretboard on click:
https://github.com/moonwave99/fretboard.js/blob/master/site/scripts/examples/events.js

In my promts you might need to deduce the correct note on a guitar fretboard given a String and a fret, or the right fret given a string and a note, etc.

In music, these are the 12 possible notes (some have two names depending on the context):
A, A#/Bb, B, C, C#/Db, D, D#/Eb, E, F, F#/Gb, G, G#/Ab

On the guitar, the string are tuned to the following notes (effectively the 0th fret):
String,Note
1,E
2,B
3,G
4,D
5,A
6,E

Then each subsequent fret up the next advances to the next note:
String 6 fret 1 = F
String 6 fret 2 = F#/Gb