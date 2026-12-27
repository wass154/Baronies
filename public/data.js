// name, faction, hp, vp, move, deploy cost, weapons[name,damage,range,accuracy,attacks], abilities
const M=[
['Protean','Contractor',12,10,3,4,[['Annihilation Nexus',4,5,1,2],['Puppeteer Nexus',2,3,0,7]],'HIVE Nexus: deploy a drone within 6, lose 2 HP, +2 heat. Shepherd Network: drone units take 1 less damage.'],
['MindFlayer','Contractor',14,12,5,6,[['Plasma Talons',5,1,1,2],['Plasma Gauntlet',3,2,1,5]],'Revel in Slaughter: +1 damage per attack made, but is crit on 8+. Deep Well Heat Sink: overheat damage -2.'],
['Lone Star','Contractor',14,8,5,4,[['Kinetic Pick',4,1,0,3],['M35 Mjolnir',4,5,1,3]],'Standoff: start a showdown for +1 accuracy and Trickshot tokens. Fan the Hammer: tokens make crits easier.'],
['Zero Day','Contractor',9,7,4,6,[['Forge Clamps',3,1,1,2],['Fusion Rifle','D6',5,0,1]],'Active Camouflage: not targetable beyond 6, attacks on it -2. Seismic Wave: push 3. Trojan Package: give a Bug.'],
['Skyfall','Pietro',12,9,6,6,[['Hullcracker',7,8,-1,2],['Avenger Silos',3,5,0,4]],'Orbital Drop: deploy anywhere. Hardlight Afterburners: ignore terrain. Laser Designator: Lock On.'],
['Tachyon','Pietro',12,9,4,5,[['Paracausal Swipe',5,1,1,4],['Photon Flick',3,3,0,4]],'Spatial Jump: dash adds 6, +1 heat. Vent Heat: cannot move, -3 heat. Redline: bonuses on overheat.'],
['Chimera','Pietro',15,7,5,5,[['Standard Bazooka',7,5,0,1],['Combat Shotgun',4,3,1,3]],'Spare Parts: repair 2 (or 8). Destination Known: reroll near objectives. Integrate: take a fallen weapon.'],
['Lodestone','Veyrathi',14,7,5,5,[['Lode Spear (melee)',5,1,1,3],['Lode Spear (throw)',5,3,1,2]],'Ferrous Armor: spend Ferro for shield, damage or repair. Steel Coffin: 5+ Ferro slows but shields.'],
['The Sovereign','Veyrathi',10,9,3,7,[['Marathon Energy Bow',10,8,-1,1],['Ornamental Knife',3,1,-2,2]],'Take Aim: stay still, +1 bow accuracy. Positive Discharge: allies hit by the bow gain shield.'],
['Orchid Eightbounds','Veyrathi',17,12,5,6,[['Master Crafted Saif',5,1,2,3],['Energy Bola',3,2,-1,2]],'Custodian: move with an adjacent ally. None Shall Fall: immune to attack effects. Martial Prowess: intercept once.']];
if(typeof module!=='undefined')module.exports=M;
