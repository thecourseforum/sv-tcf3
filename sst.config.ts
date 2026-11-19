/// <reference path="./.sst/platform/config.d.ts" />

const appDomain = "thecourseforumtest.com";

export default $config({
    app(input) {
        return {
            name: "the-course-forum",
            home: "aws",
            removal: input?.stage === "production" ? "retain" : "remove",
            protect: input?.stage === "production",
            providers: {
                aws: { region: "us-east-1" },
            },
        };
    },
    async run() {
        const vpc = new sst.aws.Vpc("Vpc", {
            az: 2,
            nat: { type: "ec2", instance: "t4g.nano" },
        });

        const database = new sst.aws.Postgres("Database", {
            vpc,
            storage: "20 GB",
        });

        const userPool = new sst.aws.CognitoUserPool("UserPool", {
            aliases: ["email"],
            domain: `auth.${appDomain}`,
        });
        // Component names are global within an SST app; keep this distinct
        // from the SvelteKit component below.
        const userPoolClient = userPool.addClient("AuthClient", {
            transform: {
                client: (args) => {
                    args.generateSecret = true;
                },
            },
        });

        const web = new sst.aws.SvelteKit("Web", {
            domain: {
                name: appDomain,
                dns: sst.aws.dns(),
            },
            vpc,
            link: [database, userPool, userPoolClient],
            environment: {
                COGNITO_REGION: "us-east-1",
                CACHE_PURGE_BACKEND: "none",
                SESSION_COOKIE_SECURE: "true",
            },
        });

        return {
            url: web.url,
            cloudFrontDistribution:
                web.nodes.distribution?.distribution?.domainName,
            userPoolId: userPool.id,
            databaseId: database.id,
        };
    },
});
