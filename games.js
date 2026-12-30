const games = [
  {"id":"dune-awakening","name":"Dune: Awakening","image":"dune-awakening.jpeg","ram":20,"disk":100,"experimental":true,"terms":["funcom"]},
  {
    "id": "ark-se",
    "name": "ARK: Survival Evolved",
    "image": "ark-survival-evolved.jpeg",
    "ram": 8,
    "disk": 60,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "ark-survival-ascended",
    "name": "ARK: Survival Ascended",
    "image": "ark-survival-ascended.jpeg",
    "ram": 16,
    "disk": 60,
    "experimental": true,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "arma-3",
    "name": "Arma 3",
    "image": "arma-3.jpeg",
    "ram": 8,
    "disk": 50,
    "experimental": true,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "arma-reforger",
    "name": "Arma Reforger",
    "image": "arma-reforger.jpeg",
    "ram": 8,
    "disk": 15,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "bedrock",
    "name": "Minecraft Bedrock",
    "image": "minecraft-bedrock.png",
    "ram": 4,
    "disk": 4,
    "terms": [
      "minecraft"
    ]
  },
  {
    "id": "cod-bo3",
    "name": "Call of Duty: Black Ops III",
    "image": "cod-bo3.jpeg",
    "ram": 4,
    "disk": 10,
    "experimental": true,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "cod-uo",
    "name": "Call of Duty: United Offensive",
    "image": "cod-uo.jpeg",
    "ram": 4,
    "disk": 5,
    "terms": [
      "activision"
    ]
  },
  {
    "id": "cod-waw",
    "name": "Call of Duty: World at War",
    "image": "cod-waw.jpeg",
    "ram": 4,
    "disk": 14,
    "terms": [
      "activision"
    ]
  },
  {
    "id": "cod",
    "name": "Call of Duty",
    "image": "cod.jpeg",
    "ram": 4,
    "disk": 3,
    "terms": [
      "activision"
    ]
  },
  {
    "id": "cod2",
    "name": "Call of Duty 2",
    "image": "cod2.jpeg",
    "ram": 4,
    "disk": 8,
    "terms": [
      "activision"
    ]
  },
  {
    "id": "cod4x",
    "name": "Call of Duty 4: Modern Warfare",
    "image": "cod4x.jpeg",
    "ram": 4,
    "disk": 7,
    "terms": [
      "activision"
    ]
  },
  {
    "id": "conan-exiles",
    "name": "Conan Exiles",
    "image": "conan-exiles.jpeg",
    "ram": 8,
    "disk": 30,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "core-keeper",
    "name": "Core Keeper",
    "image": "core-keeper.jpeg",
    "ram": 8,
    "disk": 10,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "cs2",
    "name": "Counter-Strike 2",
    "image": "cs2.jpeg",
    "ram": 8,
    "disk": 100,
    "terms": [
      "steam",
      "gslt"
    ]
  },
  {
    "id": "csgo-legacy",
    "name": "Counter-Strike: Global Offensive (Legacy)",
    "image": "csgo.jpeg",
    "ram": 8,
    "disk": 40,
    "experimental": true,
    "terms": [
      "steam",
      "gslt"
    ]
  },
  {
    "id": "dayz",
    "name": "DayZ",
    "image": "dayz.jpeg",
    "ram": 10,
    "disk": 35,
    "experimental": true,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "dont-starve-together",
    "name": "Don't Starve Together",
    "image": "dont-starve-together.jpeg",
    "ram": 6,
    "disk": 12,
    "experimental": true,
    "terms": [
      "steam",
      "klei"
    ]
  },
  {
    "id": "enshrouded",
    "name": "Enshrouded",
    "image": "enshrouded.jpeg",
    "ram": 8,
    "disk": 30,
    "experimental": true,
    "terms": [
      "enshrouded",
      "steam"
    ]
  },
  {
    "id": "factorio",
    "name": "Factorio",
    "image": "factorio.jpeg",
    "ram": 4,
    "disk": 8,
    "terms": [
      "factorio"
    ]
  },
  {
    "id": "fivem",
    "name": "GTA V ? FiveM",
    "image": "gtav.jpeg",
    "ram": 4,
    "disk": null,
    "experimental": true,
    "terms": [
      "creator-platform",
      "cfx-registration"
    ]
  },
  {
    "id": "garrys-mod",
    "name": "Garry's Mod",
    "image": "garrys-mod.jpeg",
    "ram": 4,
    "disk": 20,
    "experimental": true,
    "terms": [
      "steam",
      "gslt"
    ]
  },
  {
    "id": "hytale",
    "name": "Hytale",
    "image": "hytale.jpeg",
    "ram": 7,
    "disk": 20,
    "experimental": true,
    "terms": [
      "hytale",
      "session",
      "identity"
    ]
  },
  {
    "id": "minecraft",
    "name": "Minecraft Java",
    "image": "minecraft-java.png",
    "ram": 3,
    "disk": null,
    "terms": [
      "minecraft"
    ]
  },
  {
    "id": "openmp",
    "name": "GTA San Andreas · open.mp",
    "image": "openmp-game.jpeg",
    "ram": 0.75,
    "disk": null,
    "terms": [
      "gamemode"
    ]
  },
  {
    "id": "palworld",
    "name": "Palworld",
    "image": "palworld.jpeg",
    "ram": 8,
    "disk": 30,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "project-zomboid",
    "name": "Project Zomboid",
    "image": "project-zomboid.jpeg",
    "ram": 7,
    "disk": 20,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "rust",
    "name": "Rust",
    "image": "rust.jpeg",
    "ram": 8,
    "disk": 20,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "satisfactory",
    "name": "Satisfactory",
    "image": "satisfactory.jpeg",
    "ram": 8,
    "disk": 30,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "seven-days-to-die",
    "name": "7 Days to Die",
    "image": "7-days-to-die.jpeg",
    "ram": 8,
    "disk": 20,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "sons-of-the-forest",
    "name": "Sons of the Forest",
    "image": "sons-of-the-forest.jpeg",
    "ram": 8,
    "disk": 20,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "soulmask",
    "name": "Soulmask",
    "image": "soulmask.jpeg",
    "ram": 8,
    "disk": 30,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "space-engineers",
    "name": "Space Engineers",
    "image": "space-engineers.jpeg",
    "ram": 12,
    "disk": 35,
    "experimental": true,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "terraria",
    "name": "Terraria",
    "image": "terraria.jpeg",
    "ram": 4,
    "disk": 4,
    "terms": []
  },
  {
    "id": "tf2",
    "name": "Team Fortress 2",
    "image": "tf2.jpeg",
    "ram": 4,
    "disk": 40,
    "experimental": true,
    "terms": [
      "steam",
      "gslt"
    ]
  },
  {
    "id": "unturned",
    "name": "Unturned",
    "image": "unturned.jpeg",
    "ram": 8,
    "disk": 10,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "v-rising",
    "name": "V Rising",
    "image": "v-rising.jpeg",
    "ram": 8,
    "disk": 20,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "valheim",
    "name": "Valheim",
    "image": "valheim.jpeg",
    "ram": 8,
    "disk": 20,
    "terms": [
      "steam"
    ]
  },
  {
    "id": "venice-unleashed",
    "name": "Battlefield 3 – Venice Unleashed",
    "image": "bf3.jpeg",
    "ram": 4,
    "disk": 4,
    "experimental": true,
    "terms": [
      "ea-user-agreement",
      "bf3-files",
      "server-key",
      "ea-token"
    ]
  },
  {
    "id": "windrose",
    "name": "Windrose",
    "image": "windrose.jpeg",
    "ram": 8,
    "disk": 36,
    "terms": [
      "windrose"
    ]
  }
];
