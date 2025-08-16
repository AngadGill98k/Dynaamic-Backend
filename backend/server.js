const express = require("express");
const path = require("path");
const app = express();
const PORT = 3001


const http = require("http")
const server = http.createServer(app)
const { Server } = require("socket.io")
const io = new Server(server, {
  cors: {
    origin: "*",
    // origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});


io.on('connection', (socket) => {
  console.log("user connected");
  console.log(socket.id);



  socket.on('disconnect', () => {
    console.log("user disconnected");
  })
})


app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));


const bcrypt = require("bcrypt");

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()








const cors = require("cors");
app.use(cors({
  origin: "*",
  // origin: "http://localhost:3000",
  methods: ["GET", "POST"],
  credentials: true
}));


const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET_KEY || 'secret';


passport.use(new LocalStrategy({
  usernameField: 'mail',
  passwordField: 'pass'
}, async (mail, pass, done) => {
  const user = await prisma.user.findUnique({ where: { mail: mail } });
  if (!user) return done(null, false, { message: 'Incorrect username.' });
  const hashedpass = await bcrypt.compare(pass, user.pass);
  if (!hashedpass) return done(null, false, { message: 'Incorrect password.' });
  return done(null, user);
}));


const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: SECRET_KEY || 'secret'
};

passport.use(new JwtStrategy(opts, async (jwt_payload, done) => {

  const user = await prisma.user.findUnique({ where: { id: jwt_payload.id } });
  if (user) {
    return done(null, user.id);
  } else {
    return done(null, false);
  }
}));


app.use(passport.initialize());



const multer = require("multer");
const { info } = require("console");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + file.originalname);
  }
})
const upload = multer({ storage: storage });


app.use('/uploads', express.static('uploads'));



const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express5');
const { ApolloServerPluginDrainHttpServer } = require('@apollo/server/plugin/drainHttpServer');
const { GraphQLJSON } = require('graphql-type-json');


const typeDefs = `
  scalar JSON

  type User {
    id: ID!
    name: String!
    pass: String!
    mail: String!
  } 

  type Database {
    id: ID!
    db_name: String!
    admin: Int!
    sub_admin: [Int]!
    members: [Int]!
    data: [JSON!]
  }

  type Query {
    get_user(id: ID!): User
    get_db(id: ID!): Database

  }
  type AuthResponse {
  message: String!
  token: String
  id: ID
  name: String
  mail: String
}

  type Mutation {
    signup(data: JSON!): JSON
    signin(name: String!, pass: String!, mail: String!,db_id: ID!,table_name: String!): AuthResponse
    find_customers(db_id: ID!,details: JSON!): User
    add_row(data: JSON!): Database
    find(data: JSON!): JSON
    update(data: JSON!): JSON
    }
`;

const resolvers = {
  JSON: GraphQLJSON,

  Query: {


    get_user: async (parent, args) => {
      return await prisma.user.findUnique({ where: { id: Number(args.id) } });
    },


    get_db: async (parent, args) => {
      console.log(args.id);
      let database = await prisma.databases.findFirst({ where: { admin: Number(args.id) } });
      console.log(database);
      return database
    }
  },

  Mutation: {
    signup: async (parent, args) => {
      const { data } = args;
      const { db_id, tables } = data;

      let database = await prisma.databases.findUnique({ where: { id: db_id } });
      console.log("database is", database);

      if (!database || !Array.isArray(database.data)) {
        console.log("Invalid database data");
        return null;
      }

      // Loop over each table provided in input
      tables.forEach(table => {
        let dbTable = database.data.find(t => t.table_name === table.table_name);

        if (dbTable) {
          // Loop over data rows to insert
          table.data.forEach(obj => {
            let col = dbTable.columns.find(c => c.column_name === obj.column_name);
            if (col) {
              // Make sure the column has a rows array
              if (!Array.isArray(col.rows)) {
                col.rows = [];
              }
              if (col.column_name === "pass" || col.column_name === "password") {
                let hashedpass = bcrypt.hashSync(obj.data_to_insert, 10);
                const rowIndex = col.rows.push(hashedpass) - 1; // push returns new length
                col.unique.push(rowIndex);
              } else {
                const rowIndex = col.rows.push(obj.data_to_insert) - 1; // push returns new length
                col.unique.push(rowIndex);
              }

            }
          });
        }
      });

      console.log("Updated database data:", JSON.stringify(database.data, null, 2));

      // Save the updated data back to the DB
      await prisma.databases.update({
        where: { id: db_id },
        data: { data: database.data }
      });

      return database;
    },
    signin: async (parent, args) => {

      console.log("signin", args);
      let { name, pass, mail, db_id, table_name } = args;
      console.log(name, pass, mail, db_id, table_name);
      const db_id_int = Number(db_id);


      let database = await prisma.databases.findUnique({ where: { id: db_id_int } });

      if (!database) {
        return { message: "Database not found", token: null, id: null, name: null, mail: null };
      }
      let table = database.data.find(t => t.table_name === args.table_name);
      console.log("table is", table);
      if (!table) {
        return { message: "Table not found", token: null, id: null, name: null, mail: null };
      }
      let mailColumn = table.columns.find(c => c.column_name === "mail");

      if (!mailColumn) {
        return { message: "User not found", token: null, id: null, name: null, mail: null };
      }

      // Get the index of the email in the rows array
      let userIndex = mailColumn.rows.findIndex(r => r === mail);

      if (userIndex === -1) {
        return { message: "User not found", token: null, id: null, name: null, mail: null };
      }

      console.log("User index in rows array:", userIndex);

      let pass_col = table.columns.find(c => c.column_name === "pass" || c.column_name === "password");

      if (!pass_col) {
        return { message: "Password column not found", token: null, id: null, name: null, mail: null };
      }

      // Use the same index as the email
      let hashedPass = pass_col.rows[userIndex];

      console.log("Hashed password for this user:", hashedPass);

      // Then compare with bcrypt
      const valid = await bcrypt.compare(pass, hashedPass);
      if (!valid) {
        return { message: "Incorrect password", token: null, id: null, name: null, mail: null };
      }
      let id = userIndex; // or generate some unique ID if needed
      let mailcolumn = table.columns.find(c => c.column_name === "mail");
      let nameColumn = table.columns.find(c => c.column_name === "user"); // or "name"
      let mailValue = mailcolumn.rows[userIndex];
      let nameValue = nameColumn ? nameColumn.rows[userIndex] : null;

      const payload = {
        id,          // use the row index as a simple ID
        mail: mailValue
      };
      const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

      return {
        message: "Login successful",
        token,
        id: "user.id",
        name: "user.name",
        mail: "user.mail"
      };
    },

    add_row: async (parent, args) => {
      const { data } = args;
      const { db_id, tables } = data;

      let database = await prisma.databases.findUnique({ where: { id: db_id } });
      console.log("database is", database);

      if (!database || !Array.isArray(database.data)) {
        console.log("Invalid database data");
        return null;
      }

      // Loop over each table provided in input
      tables.forEach(table => {
        let dbTable = database.data.find(t => t.table_name === table.table_name);

        if (dbTable) {
          // Loop over data rows to insert
          table.data.forEach(obj => {
            let col = dbTable.columns.find(c => c.column_name === obj.column_name);
            if (col) {
              // Make sure the column has a rows array
              if (!Array.isArray(col.rows)) {
                col.rows = [];
              }
              col.rows.push(obj.data_to_insert);
              col.unique.push(obj.userid);
            }
          });
        }
      });

      console.log("Updated database data:", JSON.stringify(database.data, null, 2));

      // Save the updated data back to the DB
      await prisma.databases.update({
        where: { id: db_id },
        data: { data: database.data }
      });

      return database;
    },

    find: async (parent, args) => {
      const { data } = args;
      const { db_id, tables } = data;

      let database = await prisma.databases.findUnique({ where: { id: db_id } });

      if (!database || !Array.isArray(database.data)) {
        throw new Error("Database data not found or invalid");
      }

      let results = [];

      tables.forEach(({ table_name, unique }) => {
        // Find the table in the database
        let dbTable = database.data.find(t => t.table_name === table_name);
        if (!dbTable) return;

        let foundRow = {};

        dbTable.columns.forEach(col => {
          // Check if this column has the unique ID
          let uniqueIndex = col.unique.findIndex(u => u === unique);
          if (uniqueIndex !== -1) {
            // Use the index to grab the corresponding row value
            foundRow[col.column_name] = col.rows[uniqueIndex];
          }
        });

        results.push({
          table_name,
          row: foundRow
        });
      });

      return results;
    },

    update: async (parent, args) => {
      const { data } = args;
      const { db_id, tables } = data;

      // Fetch the database
      let database = await prisma.databases.findUnique({ where: { id: db_id } });

      if (!database || !Array.isArray(database.data)) {
        throw new Error("Database data not found or invalid");
      }

      tables.forEach((table) => {
        database.data.forEach((dbTable) => {
          if (dbTable.table_name === table.table_name) {
            table.data.forEach((obj) => {
              let col = dbTable.columns.find((c) => c.column_name === obj.column_name);
              if (col) {
                let uniqueIndex = col.unique.findIndex((u) => u === obj.userid);
                if (uniqueIndex !== -1) {
                  // Update the existing row at the matched index
                  col.rows[uniqueIndex] = obj.data_to_insert;
                }
              }
            });
          }
        });
      });

      // Persist the updated database to Prisma
      await prisma.databases.update({
        where: { id: db_id },
        data: { data: database.data }
      });

      // Return the updated database
      return database;
    }


  }
};

const apollo = new ApolloServer({ typeDefs, resolvers, plugins: [ApolloServerPluginDrainHttpServer({ httpServer: server })] });

app.post('/signin', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ message: info.message || 'Login failed' });
    }
    const payload = { id: user.id, mail: user.mail };
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

    return res.json({ message: 'Login successful', token });

  })(req, res, next);

});

app.post('/signup', async (req, res) => {
  try {
    const { name, pass, mail } = req.body;
    const hashedpass = await bcrypt.hash(pass, 10);
    const user = await prisma.user.create({
      data: {
        name,
        mail,
        pass: hashedpass
      }
    });
    res.status(201).json({ message: 'Signup successful' });
  } catch (err) {
    res.status(500).json({ error: err.message, msg: false });
  }
});

app.post('/logout', (req, res) => {
  req.logout(err => {
    if (err) return res.status(500).send('Logout error');
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.send('Logged out');
    });
  });
});

//use this is proected routes passport.authenticate('jwt', { session: false }),

app.get('/get_id', passport.authenticate('jwt', { session: false }), (req, res) => {
  try {
    let userid = req.user
    console.log("id is ", userid);
    res.status(200).json({ message: 'GET success', userid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/get_db', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    let userid = req.user
    console.log("id is ", userid);

    let db = await prisma.databases.findMany({ where: { admin: userid } });
    if (!db) {
      return res.status(404).json({ message: 'DB not found', msg: false });
    }
    // Your logic here
    res.status(201).json({ message: 'POST success', msg: true, list: db });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/add_db', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { input } = req.body;
    let userid = req.user
    console.log("id is ", userid);
    let db = await prisma.databases.create({ data: { db_name: input, admin: userid } });

    // Your logic here
    if (!db) {
      return res.status(404).json({ message: 'DB not found', msg: false });
    }
    res.status(201).json({ message: 'POST success', msg: true, list: db });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/get_db_data', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { db } = req.body;
    let dbdata = await prisma.databases.findUnique({ where: { id: db } });
    if (!dbdata) {
      return res.status(404).json({ message: 'DB not found', msg: false });
    }
    // Your logic here
    res.status(201).json({ message: 'POST success', msg: true, info: dbdata });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/add_table', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { input, db } = req.body;
    let userid = req.user;

    // Fetch database record
    let database = await prisma.databases.findUnique({ where: { id: db } });

    // Access control check
    if (database.admin !== userid && !database.sub_admin.includes(userid)) {
      return res.status(404).json({ message: 'DB not found', msg: false });
    }

    // Append new table to the data array
    const updatedData = [
      ...database.data,
      {
        table_name: input,
        columns: []
      }
    ];

    // Save updated data back to DB
    await prisma.databases.update({
      where: { id: db },
      data: {
        data: updatedData
      }
    });

    res.status(201).json({ message: 'POST success', msg: true });
  } catch (err) {
    res.status(500).json({ error: err.message, msg: false });
  }
});

app.post('/add_column', passport.authenticate('jwt', { session: false }), async (req, res) => {
  try {
    const { column_name, datatype, constraint, key, db, act_table } = req.body;
    let database = await prisma.databases.findUnique({ where: { id: db } });
    console.log("database is ", database);
    console.log("act_table is ", act_table);
    let table = database.data.find((obj) => {
      if (obj.table_name === act_table.table_name) {
        return obj;
      }
    })

    table.columns.push({ column_name, datatype, constraint, key, rows: [], unique: [] });

    console.log("table is ", table);
    await prisma.databases.update({
      where: { id: db },
      data: { data: database.data }
    });
    res.status(201).json({ message: 'POST success', table, msg: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  await apollo.start();

  // 4️⃣ Apply Express middleware
  app.use('/graphql', expressMiddleware(apollo));

  // 5️⃣ Start Express server
  server.listen(3001, () => {
    console.log("server started");
  })
}

startServer();
