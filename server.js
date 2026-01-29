const express = require("express");
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const app = express();

app.get("/games/:placeId/:name", async (req, res) => {
  try {
    const placeId = req.params.placeId;

    // Get universeId from placeId
    const universeRes = await fetch(`https://apis.roblox.com/universes/v1/places/${placeId}/universe`);
    const universeData = await universeRes.json();
    const universeId = universeData.universeId;

    // Get game data
    const gameRes = await fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`);
    const gameData = (await gameRes.json()).data[0];

    // Format dates nicely
    const createdDate = new Date(gameData.created).toLocaleDateString();
    const updatedDate = new Date(gameData.updated).toLocaleDateString();

    // Discord-friendly markdown message
    const discordMessage = `
**${gameData.name}**

❓ ${gameData.description}

👤 Visits: ${gameData.visits.toLocaleString()}
👥 Active Players: ${gameData.playing.toLocaleString()}
⭐ Favorites: ${gameData.favorites.toLocaleString()}
🔨 Game Created: ${createdDate}
🔧 Game Updated: ${updatedDate}
👍 Likes: ${gameData.likes.toLocaleString()}
👎 Dislikes: ${gameData.dislikes.toLocaleString()}
🔢 Server Size: ${gameData.maxPlayers}
🎮 Genre: ${gameData.genre}
`;

    // Send as plain text (so Discord shows it correctly)
    res.setHeader("Content-Type", "text/plain");
    res.send(discordMessage);

  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching game data");
  }
});

app.listen(3000, () => console.log("Running on port 3000"));