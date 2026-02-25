"use strict";

const { promisify } = require("util");
const prompt = require("prompts");
const exec = promisify(require("child_process").exec);

let interval;

(async function () {
  const questions = [
    {
      type: "confirm",
      name: "autoUpdate",
      message: "↪️  Would you like to fetch the SDLs from backend ?",
      active: "yes",
      inactive: "no",
    },
    {
      type: "multiselect",
      name: "servers",
      message: "📥 Pick the services you'd like to fetch ",
      hint: false,
      initial: "woGen",
      choices: [
        { title: "WorkOrder General", value: "woGen" },
        { title: "WorkOrder Custom", value: "woCus" },
        { title: "Asset General", value: "asGen" },
        { title: "Asset Custom", value: "asCus" },
        { title: "Facility General", value: "faGen" },
        { title: "Facility Custom", value: "faCus" },
        { title: "Announcement General", value: "anGen" },
        { title: "Announcement Custom", value: "anCus" },
        { title: "User General", value: "usGen" },
        { title: "User Custom", value: "usCus" },
      ],
    },
  ];

  const answers = await prompt(questions, { onCancel: cleanup, onSubmit: cleanup });
  const deleteNonGeneral = (module) =>
    `find ./src/graphql/*/${module}/* -type f -name "*.hooks.tsx" | grep -v '.general.hooks.tsx' | xargs rm -f`;

  const { servers } = answers;
  const map = {
    woGen: {
      name: "Workorder",
      file: "./codegen_config/schemas/workorder.general.graphql",
      link: "http://localhost:3015/general-graphql",
      cmd: "rm -rf ./src/graphql/*/workorder/*.general.hooks.tsx && npm run graphql-codegen -- --config codegen_config/codegen.workorder.general.yml",
    },
    woCus: {
      name: "Workorder",
      file: "./codegen_config/schemas/workorder.graphql",
      link: "http://localhost:3015/graphql",
      cmd: `${deleteNonGeneral(
        "workorder",
      )} && npm run graphql-codegen -- --config codegen_config/codegen.workorder.yml`,
    },
    asGen: {
      name: "Asset",
      file: "./codegen_config/schemas/asset.general.graphql",
      link: "http://localhost:3014/general-graphql",
      cmd: "rm -rf ./src/graphql/*/asset/*.general.hooks.tsx && npm run graphql-codegen -- --config codegen_config/codegen.asset.general.yml",
    },
    asCus: {
      name: "Asset",
      file: "./codegen_config/schemas/asset.graphql",
      link: "http://localhost:3014/graphql",
      cmd: `${deleteNonGeneral("asset")} && npm run graphql-codegen -- --config codegen_config/codegen.asset.yml`,
    },
    faGen: {
      name: "Facility",
      file: "./codegen_config/schemas/facility.general.graphql",
      link: "http://localhost:3010/general-graphql",
      cmd: "rm -rf ./src/graphql/*/facility/*.general.hooks.tsx && npm run graphql-codegen -- --config codegen_config/codegen.facility.general.yml",
    },
    faCus: {
      name: "Facility",
      file: "./codegen_config/schemas/facility.graphql",
      link: "http://localhost:3010/graphql",
      cmd: `${deleteNonGeneral("facility")} && npm run graphql-codegen -- --config codegen_config/codegen.facility.yml`,
    },
    anGen: {
      name: "Announcement",
      file: "./codegen_config/schemas/announcement.general.graphql",
      link: "http://localhost:3018/general-graphql",
      cmd: `${deleteNonGeneral(
        "announcement",
      )} && npm run graphql-codegen -- --config codegen_config/codegen.announcement.yml`,
    },
    anCus: {
      name: "Announcement",
      file: "./codegen_config/schemas/announcement.graphql",
      link: "http://localhost:3018/graphql",
      cmd: `${deleteNonGeneral(
        "announcement",
      )} && npm run graphql-codegen -- --config codegen_config/codegen.announcement.yml`,
    },

    usGen: {
      name: "User",
      file: "./codegen_config/schemas/user.general.graphql",
      link: "http://localhost:3012/general-graphql",
      cmd: "rm -rf ./src/graphql/*/user/*.general.hooks.tsx && npm run graphql-codegen -- --config codegen_config/codegen.user.general.yml",
    },
    usCus: {
      name: "User",
      file: "./codegen_config/schemas/user.graphql",
      link: "http://localhost:3012/graphql",
      cmd: `${deleteNonGeneral("user")} && npm run graphql-codegen -- --config codegen_config/codegen.user.yml`,
    },

    siGen: {
      name: "Site",
      file: "./codegen_config/schemas/site.general.graphql",
      link: "http://localhost:3021/general-graphql",
      cmd: "rm -rf ./src/graphql/*/site/*.general.hooks.tsx && npm run graphql-codegen -- --config codegen_config/codegen.site.general.yml",
    },
    siCus: {
      name: "Site",
      file: "./codegen_config/schemas/site.graphql",
      link: "http://localhost:3021/graphql",
      cmd: `${deleteNonGeneral("site")} && npm run graphql-codegen -- --config codegen_config/codegen.site.yml`,
    },
  };
  if (answers.autoUpdate) {
    console.log(
      "\x1b[36m%s\x1b[0m",
      `
    Syncing the schemas from the backend 🚀
    `,
    );

    await Promise.all(
      servers.map(async (server) => {
        await exec(
          `./node_modules/.bin/get-graphql-schema ${map[server].link} > ${map[server].file}`,
          (err, stdout, stderr) => {
            if (err) {
              console.log("Something went wrong", " " + map[server].name + " Server might be down");

              // console.error("Error:");
              console.error(err);
            }
            console.log(stdout);
            if (stderr) {
              console.log("Something went wrong", " " + map[server].name + " Server might be down");
            }
          },
        );
      }),
    );
  } else {
    console.log(
      "\x1b[36m%s\x1b[0m",
      `
    Cool the I'll read the schema from the local files in /schema folder 🚀
    `,
    );
  }

  try {
    await Promise.all(
      servers.map(async (server) => {
        try {
          const command = map[server].cmd;
          const { stdout, stderr } = await exec(command);

          for (const line of stdout.split("\n")) {
            console.log("\x1b[32m%s\x1b[0m", line);
          }
          for (const line of stderr.split("\n")) {
            console.log(line);
          }
        } catch (e) {
          console.log("Error Generating types of " + map[server].name + " Server");
          // console.log("\x1b[31m%s\x1b[0m", e);
        }
      }),
    );
  } catch (error) {
    console.error("Something went wrong");
    console.error(error);
  }
})();

function cleanup() {
  clearInterval(interval);
}
