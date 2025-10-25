import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema.js";
import db from "./_db.js";


const resolvers = {
    Query: {
        reviews: () => db.reviews,
        games: () => db.games,
        authors: () => db.authors,
        review: (_, args) => db.reviews.find(rev => rev.id === args.id),
        game: (_, args) => db.games.find(game => game.id === args.id),
        author: (_, args) => db.authors.find(auth => auth.id === args.id)
    },
    Game: {
        reviews: (parent) => db.reviews.filter(rev => rev.game_id === parent.id)
    },
    Author: {
        reviews: (parent) => db.reviews.filter(rev => rev.author_id === parent.id)
    },
    Review: {
        author: (parent) => db.authors.find((auth) => auth.id === parent.author_id),
        game: (parent) => db.games.find((auth) => auth.id === parent.game_id)
    },
    Mutation: {
        addGame: (_, args) => {
            const game = {
                ...args.game,
                id: Math.floor(Math.random() * 10000).toString(),
            }
            db.games.push(game);
            return game;
        },
        updateGame: (_, args) => {
            db.games = db.games.map(game => {
                if (game.id === args.id) {
                    return {...game, ...args.game}
                }
                return game;
            });
            return db.games.find(game => game.id === args.id);
        },
        deleteGame: (_, args) => {
            db.games = db.games.filter(game => game.id !== args.id);
            return db.games;
        },
    }
}

// Server Setup
const server = new ApolloServer({
    // typeDefs -- definition of types of data
    typeDefs: typeDefs,
    // resolvers
    resolvers: resolvers
});

const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 }
});


console.log('Server ready at port', 4000);
