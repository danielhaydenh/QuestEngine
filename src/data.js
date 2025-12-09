// src/data.js

export const ORACLE_ANSWERS = ["Yes, and...", "Yes", "Yes, but...", "No, but...", "No", "No, and..."];
export const NPC_DESCRIPTORS = ["Grumpy", "Mysterious", "Cheerful", "Nervous", "Arrogant", "Helpful", "Suspicious", "Dying", "Ghostly", "Mechanical", "Drunken", "Ancient", "Childlike", "Scarred"];
export const NPC_ROLES = ["Merchant", "Guard", "Wizard", "Thief", "Noble", "Peasant", "Mercenary", "Cultist", "Artificer", "Bard", "Innkeeper", "Knight", "Beggar", "Assassin"];
export const TWIST_IDEAS = [
    "A sudden storm makes travel impossible.",
    "An important item goes missing.",
    "An old enemy reveals themselves.",
    "The ground begins to shake violently.",
    "The local authorities arrive to arrest the party.",
    "A trusted ally betrays the group.",
    "The lights go out, plunging the area into darkness.",
    "A magic portal opens nearby.",
    "A scream is heard from the next room.",
    "The reward for the quest is revealed to be a lie."
];

export const CAMPAIGN_GENRES = ["High Fantasy", "Dark Fantasy", "Sci-Fi", "Cyberpunk", "Horror", "Steampunk", "Post-Apocalyptic", "Eldritch Horror"];
export const CAMPAIGN_TONES = ["Heroic", "Gritty", "Humorous", "Mystery", "Political", "Survival", "Whimsical"];
export const CAMPAIGN_THEMES = ["Ancient Evil", "Political Intrigue", "Treasure Hunt", "Monster of the Week", "Rebellion", "Survival", "Heist", "Discovery"];
export const CAMPAIGN_SETTINGS = ["Mega-City", "Enchanted Forest", "Underdark", "High Seas", "Desert Wasteland", "Space Station", "Haunted Castle", "Floating Isles"];

export const FIRST_NAMES = [
  "Arthur", "Olivia", "George", "Amelia", "Harry", "Isla", "Noah", "Ava", "Jack", "Mia", 
  "Leo", "Ivy", "Oscar", "Lily", "Charlie", "Sophie", "Henry", "Florence", "Thomas", "Isabella", 
  "Alfie", "Willow", "Archie", "Poppy", "Theo", "Elsie", "Freddie", "Emily", "William", "Grace", 
  "James", "Evie", "Joshua", "Ruby", "Oliver", "Daisy", "Jacob", "Chloe", "Ethan", "Alice", 
  "Lucas", "Sienna", "Alexander", "Charlotte", "Edward", "Freya", "Daniel", "Matilda", "Samuel", "Evelyn"
];
export const LAST_NAMES = ["Stormwind", "Ironfoot", "Nightshade", "Swift", "Crow", "Brightwood", "Darkwater", "Fireforge", "Moonwhisper", "Stoutheart", "Viper", "Gloom", "Ash", "Frost", "Thorn", "Oakenshield"];

export const BASIC_ITEMS = ["50ft Rope", "Torches (10)", "Rations (5)", "Waterskin", "Bedroll", "Tinderbox", "Crowbar", "Hammer", "Piton", "Grappling Hook", "Manacles", "Mirror", "Oil (flask)", "Paper", "Ink Pen", "Bag of Sand", "Chalk", "Whistle", "Empty Vial", "Fishing Tackle"];

export const COHESIVE_THEMES = [
  {
    label: "The Reluctant Hero",
    personalities: ["Nervous", "Cautious", "Humble", "Compassionate", "Anxious"],
    backstories: ["I was a simple farmer before this.", "I stumbled into a portal by accident.", "I was conscripted against my will."],
    items: ["Keepsake Locket", "Bag of Seeds", "Walking Stick", "Lucky Coin"]
  },
  {
    label: "The Vengeful Avenger",
    personalities: ["Grim", "Determined", "Aggressive", "Stoic", "Cold"],
    backstories: ["I am the sole survivor of a massacre.", "I was betrayed by my commander.", "My family was taken by cultists."],
    items: ["Broken Weapon Hilt", "List of Names", "Tattered Cloak", "Whetstone"]
  },
  {
    label: "The Scoundrel",
    personalities: ["Charming", "Deceptive", "Greedy", "Witty", "Flamboyant"],
    backstories: ["I grew up on the mean streets.", "I was exiled for a crime I definitely committed.", "I won my gear in a card game."],
    items: ["Set of Loaded Dice", "Crowbar", "Fake ID", "Deck of Cards"]
  },
  {
    label: "The Noble Protector",
    personalities: ["Brave", "Honorable", "Loyal", "Righteous", "Stiff"],
    backstories: ["I was knighted on the battlefield.", "I was trained in a sacred temple.", "I am the last guardian of a fallen city."],
    items: ["Signet Ring", "Badge of Office", "Polishing Cloth", "Scroll of Pedigree"]
  },
  {
    label: "The Wandering Scholar",
    personalities: ["Curious", "Absent-minded", "Know-it-all", "Eccentric", "Analytical"],
    backstories: ["I was kicked out of the academy.", "I found a tome of forbidden lore.", "I seek the library of the gods."],
    items: ["Empty Journal", "Bottle of Ink", "Strange Fossil", "Magnifying Glass"]
  },
   {
    label: "The Mystic Outcast",
    personalities: ["Mysterious", "Quiet", "Eerie", "Cryptic", "Intense"],
    backstories: ["I was raised by spirits in the forest.", "I woke up in a circle of mushrooms with no memory.", "I was cursed by a hag."],
    items: ["Bag of Bones", "Dried Herbs", "Totem Carving", "Crystal Shard"]
  }
];
