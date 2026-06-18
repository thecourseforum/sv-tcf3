import type { PageServerLoad } from "./$types";
import { setPublicCache, globalTag } from "$lib/server/cache";

/**
 * About page — fully static/anonymous.
 * Team data is hardcoded (sourced from Django JSON fixtures).
 * Cache aggressively with globalTag (only purged on full cache bust).
 */
export const load: PageServerLoad = async ({ setHeaders }) => {
    setPublicCache(setHeaders, [globalTag()], { sMaxAge: 604800 });

    return {
        executiveTeam: [
            {
                name: "Joyce Yang",
                initials: "JY",
                role: "President",
                classYear: "2027",
            },
            {
                name: "Yogesh Thambidurai",
                initials: "YT",
                role: "VP | Infrastructure Engineering",
                classYear: "2029",
            },
            {
                name: "Jack Rhoa",
                initials: "JR",
                role: "VP | Infrastructure Engineering",
                classYear: "2028",
            },
            {
                name: "Julia Chen",
                initials: "JC",
                role: "VP | Product Engineering",
                classYear: "2029",
            },
            {
                name: "Rohit Kamath",
                initials: "RK",
                role: "VP | Product Engineering",
                classYear: "2029",
            },
            {
                name: "Tara Vidyababu",
                initials: "TV",
                role: "VP | Design",
                classYear: "2028",
            },
            {
                name: "Akeeb Kalam",
                initials: "AK",
                role: "VP | Marketing",
                classYear: "2027",
            },
            {
                name: "Aleena Patel",
                initials: "AP",
                role: "Treasurer",
                classYear: "2029",
            },
            {
                name: "Tiffany Park",
                initials: "TP",
                role: "Secretary",
                classYear: "2028",
            },
        ],
        engineeringTeam: [
            {
                name: "Joyce Yang",
                initials: "JY",
                role: "President",
                classYear: "2027",
                githubUsername: "jo-hya",
            },
            {
                name: "Yogesh Thambidurai",
                initials: "YT",
                role: "VP | Infrastructure Engineering",
                classYear: "2029",
                githubUsername: "gyoge0",
            },
            {
                name: "Jack Rhoa",
                initials: "JR",
                role: "VP | Infrastructure Engineering",
                classYear: "2028",
                githubUsername: "jackrhoa",
            },
            {
                name: "Julia Chen",
                initials: "JC",
                role: "VP | Product Engineering",
                classYear: "2029",
                githubUsername: "juliaxchen",
            },
            {
                name: "Rohit Kamath",
                initials: "RK",
                role: "VP | Product Engineering",
                classYear: "2029",
                githubUsername: "R0hit-0",
            },
            {
                name: "Hanzhe Dong",
                initials: "HD",
                role: "Developer",
                classYear: "2027",
                githubUsername: "Charka123",
            },
            {
                name: "Ayan Rasulova",
                initials: "AR",
                role: "Developer",
                classYear: "2027",
                githubUsername: "ayanrasulova",
            },
            {
                name: "Himesh Ahuja",
                initials: "HA",
                role: "Developer",
                classYear: "2029",
                githubUsername: "meshhi13",
            },
            {
                name: "Ishan Ajwani",
                initials: "IA",
                role: "Developer",
                classYear: "2029",
                githubUsername: "IshanA2007",
            },
            {
                name: "Shivaths Karne",
                initials: "SK",
                role: "Developer",
                classYear: "2029",
                githubUsername: "skarne21",
            },
            {
                name: "Nathan Kim",
                initials: "NK",
                role: "Developer",
                classYear: "2029",
                githubUsername: "Nathan-Kimm",
            },
            {
                name: "Riti Lahoti",
                initials: "RL",
                role: "Developer",
                classYear: "2029",
                githubUsername: "ritilahoti",
            },
            {
                name: "Aneesh Mandapati",
                initials: "AM",
                role: "Developer",
                classYear: "2029",
                githubUsername: "Accute9",
            },
            {
                name: "Pelin Sayar",
                initials: "PS",
                role: "Developer",
                classYear: "2029",
                githubUsername: "pelin-sayar",
            },
            {
                name: "Vishwa Solaiappan",
                initials: "VS",
                role: "Developer",
                classYear: "2029",
                githubUsername: "TheSwanathan",
            },
            {
                name: "Arislan Telek",
                initials: "AT",
                role: "Developer",
                classYear: "2029",
                githubUsername: "ArislanT",
            },
        ],
        designTeam: [
            {
                name: "Tara Vidyababu",
                initials: "TV",
                role: "VP | Design",
                classYear: "2028",
            },
            {
                name: "Maya Degafe",
                initials: "MD",
                role: "Designer",
                classYear: "2027",
            },
            {
                name: "Kelly Tran",
                initials: "KT",
                role: "Designer",
                classYear: "2028",
            },
            {
                name: "Ivy Kim",
                initials: "IK",
                role: "Designer",
                classYear: "2029",
            },
            {
                name: "Rohan Soma",
                initials: "RS",
                role: "Designer",
                classYear: "2029",
            },
        ],
        marketingTeam: [
            {
                name: "Akeeb Kalam",
                initials: "AK",
                role: "VP | Marketing",
                classYear: "2027",
            },
            {
                name: "Kate Dunkle",
                initials: "KD",
                role: "Marketing",
                classYear: "2027",
            },
            {
                name: "Julie Huang",
                initials: "JH",
                role: "Marketing",
                classYear: "2027",
            },
            {
                name: "Kelly Yue",
                initials: "KY",
                role: "Marketing",
                classYear: "2027",
            },
            {
                name: "Tiffany Park",
                initials: "TP",
                role: "Marketing",
                classYear: "2028",
            },
            {
                name: "Aleena Patel",
                initials: "AP",
                role: "Treasurer",
                classYear: "2029",
            },
        ],
        founders: [
            {
                name: "Jeff Bordogna",
                initials: "JB",
                role: "Co-Founder",
                classYear: "2007",
            },
            {
                name: "Alan Webb",
                initials: "AW",
                role: "Co-Founder",
                classYear: "2007",
            },
        ],
        contributors: [
            {
                group_name: "Class of 2028",
                members: [
                    {
                        name: "Yu Cao",
                        initials: "YC",
                        role: "Developer",
                        githubUsername: "YuDavidCao",
                    },
                ],
            },
            {
                group_name: "Class of 2027",
                members: [
                    {
                        name: "Alyssa Zhang",
                        initials: "AZ",
                        role: "Treasurer | Marketing",
                    },
                    {
                        name: "Lexie Chen",
                        initials: "LC",
                        role: "Developer",
                        githubUsername: "LexieChen1",
                    },
                    {
                        name: "Namai Kureishi",
                        initials: "NK",
                        role: "Developer",
                        githubUsername: "namaikureishi",
                    },
                    { name: "Carissa Chen", initials: "CC", role: "Marketing" },
                    {
                        name: "Yilin Wang",
                        initials: "YW",
                        role: "Developer",
                        githubUsername: "yilinw762",
                    },
                ],
            },
            {
                group_name: "Class of 2026",
                members: [
                    {
                        name: "Jay Lalwani",
                        initials: "JL",
                        role: "President",
                        githubUsername: "Jay-Lalwani",
                    },
                    {
                        name: "Barrett Ruth",
                        initials: "BR",
                        role: "President",
                        githubUsername: "barrett-ruth",
                    },
                    {
                        name: "Artie Humphreys",
                        initials: "AH",
                        role: "VP | Infrastructure Engineering",
                        githubUsername: "artiehumphreys",
                    },
                    {
                        name: "Blaire Zhao",
                        initials: "BZ",
                        role: "VP | Product Engineering",
                        githubUsername: "blairezh",
                    },
                    {
                        name: "Brandon Istfan",
                        initials: "BI",
                        role: "VP | Product Engineering",
                        githubUsername: "brandonistfan",
                    },
                    {
                        name: "Luke Kohler",
                        initials: "LK",
                        role: "VP | Infrastructure Engineering",
                        githubUsername: "ldkohler",
                    },
                    {
                        name: "Alex Yung",
                        initials: "AY",
                        role: "VP | Infrastructure Engineering",
                        githubUsername: "alex-yung-github",
                    },
                    {
                        name: "Ivan Kisselev",
                        initials: "IK",
                        role: "Developer",
                        githubUsername: "IvanTheEngineer",
                    },
                    {
                        name: "Emily Zhou",
                        initials: "EZ",
                        role: "Developer",
                        githubUsername: "emilyzhou",
                    },
                    {
                        name: "Phong Le",
                        initials: "PL",
                        role: "Developer",
                        githubUsername: "phongo1",
                    },
                    {
                        name: "Grace Kang",
                        initials: "GK",
                        role: "Developer",
                        githubUsername: "gckang",
                    },
                    { name: "Bree Bonner", initials: "BB", role: "Designer" },
                    {
                        name: "Bryan Katuari",
                        initials: "BK",
                        role: "Developer",
                        githubUsername: "bryankatuari",
                    },
                    {
                        name: "Michael Barnor",
                        initials: "MB",
                        role: "Developer",
                        githubUsername: "MichaelBarnor",
                    },
                    {
                        name: "Ruiyu Zhang",
                        initials: "RZ",
                        role: "Developer",
                        githubUsername: "RuiyuZhang69",
                    },
                    {
                        name: "Tommy Lam",
                        initials: "TL",
                        role: "Developer",
                        githubUsername: "t0mmylam",
                    },
                    {
                        name: "Kingsley Kim",
                        initials: "KK",
                        role: "Developer",
                        githubUsername: "kingsleykimm",
                    },
                    {
                        name: "Raffi Khondaker",
                        initials: "RK",
                        role: "Developer",
                        githubUsername: "therealraffi",
                    },
                    {
                        name: "Tino Martella",
                        initials: "TM",
                        role: "Developer",
                        githubUsername: "Tino-Martella",
                    },
                    {
                        name: "Sebastian Wiktorowicz",
                        initials: "SW",
                        role: "Developer",
                        githubUsername: "SebastianWikt",
                    },
                    {
                        name: "Collin Togher",
                        initials: "CT",
                        role: "Developer",
                        githubUsername: "ctogs",
                    },
                    { name: "Vivian Gao", initials: "VG", role: "Developer" },
                ],
            },
            {
                group_name: "Class of 2025",
                members: [
                    {
                        name: "AJ Nye",
                        initials: "AN",
                        role: "Secretary",
                        githubUsername: "ajnye",
                    },
                    {
                        name: "Hari Gajjala",
                        initials: "HG",
                        role: "Developer",
                        githubUsername: "hari-gajjala",
                    },
                    { name: "Chai Zhang", initials: "CZ", role: "Designer" },
                    {
                        name: "Shruti Bala",
                        initials: "SB",
                        role: "Developer",
                        githubUsername: "shrutibala1",
                    },
                    {
                        name: "Christina Wang",
                        initials: "CW",
                        role: "Developer",
                    },
                    {
                        name: "Anoushka Sarkar",
                        initials: "AS",
                        role: "Marketing and Design",
                    },
                    {
                        name: "Riley Fletcher",
                        initials: "RF",
                        role: "Developer",
                        githubUsername: "nrfletcher",
                    },
                    { name: "Ananya Raam", initials: "AR", role: "Designer" },
                    {
                        name: "Rachita Pathipati",
                        initials: "RP",
                        role: "VP | Marketing & Design",
                    },
                    {
                        name: "Vincent Song",
                        initials: "VS",
                        role: "Developer",
                        githubUsername: "vsong15",
                    },
                    {
                        name: "Zohaib Khalid",
                        initials: "ZK",
                        role: "Developer",
                        githubUsername: "zohaibk04",
                    },
                    {
                        name: "Junho Lee",
                        initials: "JL",
                        role: "Developer",
                        githubUsername: "junholee6a",
                    },
                    {
                        name: "Ja-Zhua Cheng",
                        initials: "JC",
                        role: "Developer",
                    },
                    { name: "Justin Park", initials: "JP", role: "Developer" },
                    {
                        name: "Olivia Seto",
                        initials: "OS",
                        role: "Developer",
                        githubUsername: "oliviaseto",
                    },
                ],
            },
            {
                group_name: "Class of 2024",
                members: [
                    {
                        name: "Ann Li",
                        initials: "AL",
                        role: "VP Infrastructure Engineering",
                        githubUsername: "Ann924",
                    },
                    {
                        name: "Oliver Song",
                        initials: "OS",
                        role: "Treasurer",
                        githubUsername: "obs4qqf",
                    },
                    {
                        name: "Lilian Zhang",
                        initials: "LZ",
                        role: "Developer",
                        githubUsername: "lilizhhh",
                    },
                    {
                        name: "Neha Bagalkot",
                        initials: "NB",
                        role: "Developer",
                        githubUsername: "nehagb99",
                    },
                    {
                        name: "Kyle Durrer",
                        initials: "KD",
                        role: "Developer",
                        githubUsername: "kmd2zjw",
                    },
                    {
                        name: "Jasmine Senesombath",
                        initials: "JS",
                        role: "Designer",
                    },
                    {
                        name: "Caesar Ning",
                        initials: "CN",
                        role: "Developer",
                        githubUsername: "Caesarsyning",
                    },
                    {
                        name: "Lilleth Snavely",
                        initials: "LS",
                        role: "Marketing and Design",
                    },
                    {
                        name: "Liza Harold",
                        initials: "LH",
                        role: "Marketing and Design",
                    },
                    {
                        name: "Edmund Chen",
                        initials: "EC",
                        role: "Marketing and Design",
                    },
                    {
                        name: "Sid Tickle",
                        initials: "ST",
                        role: "Marketing and Design",
                    },
                    { name: "Dylan Herbig", initials: "DH", role: "Developer" },
                    {
                        name: "Chase Hildebrand",
                        initials: "CH",
                        role: "Crisis Consultant",
                    },
                ],
            },
            {
                group_name: "Class of 2023",
                members: [
                    { name: "Jack Liu", initials: "JL", role: "President" },
                    { name: "Alex Shen", initials: "AS", role: "President" },
                    {
                        name: "Jules Le Menestrel",
                        initials: "JL",
                        role: "VP of Product Engineering",
                    },
                    {
                        name: "Khushi Chawla",
                        initials: "KC",
                        role: "VP of Product Engineering",
                        githubUsername: "khushic",
                    },
                    {
                        name: "Nikhil Mahajan",
                        initials: "NM",
                        role: "Data Manager",
                    },
                    {
                        name: "Borja Ingle-Fernandez",
                        initials: "BI",
                        role: "VP of Infrastructure Engineering",
                    },
                    {
                        name: "Arjun Kumar",
                        initials: "AK",
                        role: "Developer",
                        githubUsername: "arjunk01",
                    },
                    {
                        name: "Joe Kerrigan",
                        initials: "JK",
                        role: "Developer",
                        githubUsername: "joek13",
                    },
                    {
                        name: "Kartik Chugh",
                        initials: "KC",
                        role: "Developer",
                        githubUsername: "KartikChugh",
                    },
                    {
                        name: "Max von Schroeter",
                        initials: "MV",
                        role: "Marketing",
                    },
                    { name: "Jeremy Tran", initials: "JT", role: "Marketing" },
                    { name: "Zina Lahham", initials: "ZL", role: "UX Manager" },
                    {
                        name: "Dani Szabo",
                        initials: "DS",
                        role: "Marketing and Design",
                    },
                    {
                        name: "Annie Chotikul",
                        initials: "AC",
                        role: "Marketing and Design",
                    },
                    { name: "Andrew Niu", initials: "AN", role: "Developer" },
                    {
                        name: "Josh Dano",
                        initials: "JD",
                        role: "Marketing and Design",
                    },
                ],
            },
            {
                group_name: "Class of 2022",
                members: [
                    {
                        name: "Shirley Chu",
                        initials: "SC",
                        role: "VP of Marketing and Design",
                    },
                    {
                        name: "Kimberly Vo",
                        initials: "KV",
                        role: "VP of Marketing and Design",
                    },
                    {
                        name: "Vi Nguyen",
                        initials: "VN",
                        role: "Secretary and Operations Lead",
                    },
                    {
                        name: "Lauren Kim",
                        initials: "LK",
                        role: "Social Media Chair",
                    },
                    {
                        name: "Davis DeLozier",
                        initials: "DD",
                        role: "Treasurer",
                    },
                    {
                        name: "Harshita Pathipati",
                        initials: "HP",
                        role: "Developer",
                    },
                    {
                        name: "Rena Wolinsky",
                        initials: "RW",
                        role: "UX Manager",
                    },
                    {
                        name: "Anne Yong",
                        initials: "AY",
                        role: "Community and Outreach Chair",
                    },
                    {
                        name: "Pragun Ananda",
                        initials: "PA",
                        role: "Developer",
                    },
                    { name: "Twindy Pham", initials: "TP", role: "Design" },
                    { name: "Austin Houck", initials: "AH", role: "Developer" },
                ],
            },
            {
                group_name: "Class of 2021",
                members: [
                    {
                        name: "Brian Yu",
                        initials: "BY",
                        role: "President",
                        githubUsername: "brian-yu",
                    },
                    {
                        name: "Jennifer Long",
                        initials: "JL",
                        role: "President",
                        githubUsername: "j-alicia-long",
                    },
                    {
                        name: "Nikash Sethi",
                        initials: "NS",
                        role: "Developer",
                        githubUsername: "nikashs",
                    },
                    {
                        name: "Neal Patel",
                        initials: "NP",
                        role: "Developer",
                        githubUsername: "nealpatel50",
                    },
                    { name: "Dale Wilson", initials: "DW", role: "Developer" },
                    {
                        name: "Alexa Gomez",
                        initials: "AG",
                        role: "Developer",
                        githubUsername: "alexagomez",
                    },
                    {
                        name: "Jihoon Park",
                        initials: "JP",
                        role: "Developer",
                        githubUsername: "Bartleby2718",
                    },
                    {
                        name: "James Lim",
                        initials: "JL",
                        role: "Developer",
                        githubUsername: "yl2vv",
                    },
                    {
                        name: "Quyen Huynh",
                        initials: "QH",
                        role: "Developer",
                        githubUsername: "quyenxhuynh",
                    },
                    { name: "Tina Wang", initials: "TW", role: "Marketing" },
                    {
                        name: "Sierra Arnold",
                        initials: "SA",
                        role: "Marketing and Design",
                    },
                ],
            },
            {
                group_name: "Class of 2020",
                members: [
                    {
                        name: "Brad Knaysi",
                        initials: "BK",
                        role: "VP of Product Engineering",
                        githubUsername: "bradknaysi",
                    },
                    {
                        name: "Sai Konuri",
                        initials: "SK",
                        role: "VP of Infrastructure Engineering",
                        githubUsername: "saikonuri",
                    },
                    {
                        name: "Chris Zion",
                        initials: "CZ",
                        role: "Business Lead",
                    },
                ],
            },
            {
                group_name: "Class of 2019",
                members: [
                    { name: "Varun Patel", initials: "VP", role: "Developer" },
                    { name: "Ayman Mobin", initials: "AM", role: "Developer" },
                    { name: "Rohan Raval", initials: "RR", role: "Developer" },
                    { name: "Justin Barry", initials: "JB", role: "Developer" },
                    { name: "Henry Harris", initials: "HH", role: "Developer" },
                    { name: "Andrew Ton", initials: "AT", role: "Developer" },
                    {
                        name: "Jordan Farquhar",
                        initials: "JF",
                        role: "Developer",
                    },
                    {
                        name: "Anirudh Ryali",
                        initials: "AR",
                        role: "Developer",
                    },
                    {
                        name: "Oliver Nicholas",
                        initials: "ON",
                        role: "Operations Lead",
                    },
                ],
            },
            {
                group_name: "Class of 2018",
                members: [
                    {
                        name: "Christine Tsou",
                        initials: "CT",
                        role: "Developer",
                    },
                    { name: "Candace Park", initials: "CP", role: "Developer" },
                    {
                        name: "Apoorva Arunkumar",
                        initials: "AA",
                        role: "Developer",
                    },
                    { name: "Josie Chiao", initials: "JC", role: "Developer" },
                    { name: "Ann Liu", initials: "AL", role: "Business" },
                    { name: "Lizzie Redd", initials: "LR", role: "Business" },
                ],
            },
            {
                group_name: "Class of 2017",
                members: [
                    { name: "Alan Wei", initials: "AW", role: "Developer" },
                    {
                        name: "Atallah Hezbor",
                        initials: "AH",
                        role: "Developer",
                    },
                    {
                        name: "Robert Schmidt",
                        initials: "RS",
                        role: "Developer",
                    },
                    { name: "Kienan Adams", initials: "KA", role: "Developer" },
                    {
                        name: "Lawrence Hook",
                        initials: "LH",
                        role: "Developer",
                    },
                    { name: "Mario Sukkar", initials: "MS", role: "Developer" },
                    { name: "Daniel Coo", initials: "DC", role: "Developer" },
                    { name: "Ian Zheng", initials: "IZ", role: "Developer" },
                    { name: "Lewis Jones", initials: "LJ", role: "Business" },
                ],
            },
            {
                group_name: "Class of 2016",
                members: [
                    { name: "Sean Spector", initials: "SS", role: "Business" },
                ],
            },
            {
                group_name: "Class of 2015",
                members: [
                    { name: "Justin Dao", initials: "JD", role: "Developer" },
                    {
                        name: "Brian Whitlow",
                        initials: "BW",
                        role: "Developer",
                    },
                    {
                        name: "Alex Aberman",
                        initials: "AA",
                        role: "Data Engineering",
                    },
                    {
                        name: "Alex Bergman",
                        initials: "AB",
                        role: "Graphic Design",
                    },
                    {
                        name: "Sara Neel",
                        initials: "SN",
                        role: "Graphic Design",
                    },
                ],
            },
        ],
    };
};
