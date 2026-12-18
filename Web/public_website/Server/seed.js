// Usage: npm run seed   (adds/updates sample stories, safe to run many times)
require("dotenv").config();
const mongoose = require("mongoose");
const Story = require("./model/Story");

const day = 24 * 60 * 60 * 1000;
const ago = (n) => new Date(Date.now() - n * day);

const stories = [
    {
        title: "Welcome to KreolCulture",
        slug: "welcome-to-kreolculture",
        category: "Community",
        author: "KreolCulture Team",
        coverImage: "https://images.unsplash.com/photo-1550940401-69394b8e6f52?q=80&w=1632&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
        summary: "An introduction to our community and why we are telling these stories.",
        content:
            "KreolCulture is a home for the stories, languages, music and food of Creole communities around the world.\n\nCreole cultures grew where peoples met, and they carry that mix in every word and recipe. Here we publish articles written by and about the people who keep these traditions alive.\n\nRead, share and come back often. New stories are added regularly, and everyone is welcome.",
        publishedAt: ago(1),
    },
    {
        title: "The Many Voices of Creole Languages",
        slug: "many-voices-of-creole-languages",
        category: "Language",
        author: "Editorial Desk",
        coverImage: "https://picsum.photos/seed/many-voices-of-creole-languages/800/450",
        summary: "From Haiti to Mauritius to the Seychelles, Creole languages tell a shared story.",
        content:
            "Creole languages are full languages with their own grammar and vocabulary. They formed when speakers of different languages needed to communicate and, over generations, built something new.\n\nHaitian Creole, Mauritian Creole and Seychellois Creole are spoken by millions of people every day, at home, in the market and on the radio.\n\nKeeping these languages in schools, books and online helps younger generations stay proud of where they come from.",
        publishedAt: ago(3),
    },
    {
        title: "A Seat at the Table: Creole Food Traditions",
        slug: "creole-food-traditions",
        category: "Food",
        author: "Marie Laurent",
        coverImage: "https://picsum.photos/seed/creole-food-traditions/800/450",
        summary: "Slow-cooked stews, fragrant rice and the stories that come with every dish.",
        content:
            "Creole cooking blends ingredients and techniques from many places. Think of rich stews, spiced rice dishes and sauces built slowly, layer by layer.\n\nIn many families a recipe is never written down. It is taught by standing next to the person who cooks it, tasting and adjusting until it feels right.\n\nA shared meal is also how communities mark celebrations, welcome guests and remember those who are no longer with us.",
        publishedAt: ago(6),
    },
    {
        title: "Sega: Music That Moves a Community",
        slug: "sega-music-that-moves-a-community",
        category: "Music",
        author: "Jean Baptiste",
        coverImage: "https://picsum.photos/seed/sega-music-that-moves-a-community/800/450",
        summary: "The rhythm that grew in the islands of the Indian Ocean and still fills the dance floor.",
        content:
            "Sega is a music and dance tradition found in islands of the Indian Ocean. Its rolling rhythm, simple percussion and call-and-response singing invite everyone to join in.\n\nSong lyrics often speak about daily life, hardship and hope, and they are sung in Creole so that everyone understands.\n\nToday, young artists mix sega with modern sounds, carrying the tradition into new audiences.",
        publishedAt: ago(10),
    },
    {
        title: "Carnival and Festivals Across Creole Communities",
        slug: "carnival-and-festivals",
        category: "Culture",
        author: "Editorial Desk",
        coverImage: "https://picsum.photos/seed/carnival-and-festivals/800/450",
        summary: "Costumes, parades and food: how Creole communities celebrate together.",
        content:
            "Festivals are where a community shows itself to the world. Parades, bright costumes, drums and street food fill the calendar in many Creole communities.\n\nBehind the colour there is often a deeper meaning: remembering history, honouring ancestors and sharing joy after hard times.\n\nIf you ever get the chance to join one, come hungry and ready to dance.",
        publishedAt: ago(14),
    },
];

(async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        for (const s of stories) {
            await Story.updateOne({ slug: s.slug }, { $set: { ...s, status: "approved" } }, { upsert: true });
        }
        console.log(`Seeded ${stories.length} stories`);
    } catch (err) {
        console.error("Seed failed:", err.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
})();
