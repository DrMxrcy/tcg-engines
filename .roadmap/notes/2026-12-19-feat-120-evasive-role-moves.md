# FEAT-120: cards whose evasiveThreat tag moved

The deck-aware bot tagged `evasiveThreat` (and `mustAnswerThreat`) when a card's text or ability text contained "evasive". Since FEAT-120 the tag needs an Evasive keyword ability. Every card below mentions Evasive without having it (grants it, cares about it, or names an Evasive target) and loses the tag; no card gains it.

Seeded fuzz (12 strategy-policy games, random two-ink decks): with these cards excluded from the deck pool, old and new code give identical results (md5 29f55a73); the old logic, recreated, reproduces the original full-pool run (md5 54f81f01), which differs only because these cards appear in those decks.

```
MOVED 112
eM3 Captain Hook - Ruthless Pirate
gYL Donald Duck - Musketeer
bXy Donald Duck - Musketeer
81V Pascal - Rapunzel’s Companion
P20 Robin Hood - Unrivaled Archer
rWf Simba - Returned King
FjY Simba - Returned King
RUT Cruella De Vil - Fashionable Cruiser
uIO Jafar - Royal Vizier
vB7 Li Shang - Archery Instructor
1AV You Can Fly! - 
USv Peter Pan's Dagger - 
TRx Captain Amelia - First in Command
DqE Captain Hook - Master Swordsman
1tU Captain Hook - Master Swordsman
BVy Flintheart Glomgold - Lone Cheater
9Mk Little John - Robin's Pal
dLT Scrooge McDuck - Richest Duck in the World
CU2 Scrooge McDuck - Richest Duck in the World
chG Maui's Fish Hook - 
Lt1 RLS Legacy - Solar Galleon
3EB RLS Legacy - Solar Galleon
vHX Hera - Queen of the Gods
KvN Magic Broom - Aerial Cleaner
A80 Triton - Young Prince
IoO Dodge! - 
qox Imperial Bow - 
VFd Grumpy - Skeptical Knight
qmH Happy - Lively Knight
yeD Vanellope von Schweetz - Random Roster Racer
WBj Duck for Cover! - 
pGq Gazelle - Angel with Horns
jj9 Heihei - Not-So-Tricky Chicken
AVY Kakamora - Pirate Pitcher
iTQ Mr. Smee - Steadfast Mate
2ZH Wasabi - Methodical Engineer
iKn Wasabi - Methodical Engineer
LxE Longboat - 
lTK Pixie Dust - 
lpp Helga Sinclair - Tough as Nails
jaS Hiro Hamada - Armor Designer
OdY Hiro Hamada - Armor Designer
DJD Orville - Albatross Air
33J Tick-Tock - Relentless Crocodile
jH6 Emerald Coil - 
7bC Bill the Lizard - Chimney Sweep
0kv Genie - Satisfied Dragon
p7H Lumiere - Nimble Candelabra
GUa Mulan - Charging Ahead
yAl Mulan - Charging Ahead
LqE Mulan - Charging Ahead
v0p Mushu - Your Worst Nightmare
qwS Mushu - Your Worst Nightmare
4S2 The Coachman - Greedy Deceiver
ogS Zipper - Flying Ranger
kf3 Pouncing Practice - 
WEP Twitterpated - 
j65 Cruella De Vil - Fashionable Cruiser
ItI Jafar - Royal Vizier
3rs Jasmine - Fearless Princess
eiK Jasmine - Fearless Princess
8qZ Robin Hood - Unrivaled Archer
WXB Timothy Q. Mouse - Flight Instructor
uY9 Stand Out - 
an9 Stand Out - 
trN You Can Fly! - 
sHD The Magic Feather - 
BB3 Ursula - Whisper of Vanessa
BQt But I'm Much Faster - 
bIQ The Horseman Strikes! - 
9k2 The Horseman Strikes! - 
pIG The Horseman Strikes! - 
eWQ Sleepy Hollow - The Bridge
FwZ Aladdin - On the Edge of Adventure
i8r Aladdin - On the Edge of Adventure
dzM Copper - Champion of the Forest
C3q Nala - Romping in the Snow
AqR Tinker Bell - Snowflake Collector
B1p Tinker Bell - Snowflake Collector
Z5e Tinker Bell - Snowflake Collector
43t Tod - Playful Kit
y2L Education or Elimination - 
ucF Snowball Fight - 
3F4 Mother's Necklace - 
NKo Game Preserve - Protected Land
4N8 Angus - Mighty Horse
NoE Jingle Joe - Sid's Toy
QuL Mrs. Incredible - Super Stretchy
49o Like A Bird In the Sky - 
EdK Gyro-Evac - 
1Ro Buzz Lightyear - Grounded
QUJ Carl Fredricksen & Russell - Intrepid Explorers
Lco Carl Fredricksen & Russell - Intrepid Explorers
o4M Meilin Lee - Superficially Obedient
3n0 Peter Pan & Tinker Bell - Fast Friends
FAK Peter Pan & Tinker Bell - Fast Friends
zg8 Rapunzel - Escaping the Tower
oH7 Rapunzel - Escaping the Tower
nor Rapunzel - Escaping the Tower
4I7 Roo - Hunny Rogue
NS7 Vixey - Expert Fisher
iYJ Vixey - Expert Fisher
rZl Protective Aura - 
WkJ Windstorm - 
PAC Bunch of Balloons - 
7J0 Magical Hunny Staff - 
GzL Demona - Imperious Spellcaster
72S Héctor Rivera - Gone to Pieces
j1u Héctor Rivera - Gone to Pieces
SDE Madam Mim - Bauble Chaser
osH Pirate Plane - 
JEn The Beanstalk - Onward and Upward
```
