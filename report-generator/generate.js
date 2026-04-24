const fs = require("fs");
const path = require("path");
const { 
    Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak, 
    AlignmentType, BorderStyle, Header, Footer, PageNumber, NumberFormat, 
    Table, TableRow, TableCell, WidthType 
} = require("docx");

const PAGE_BREAK = new Paragraph({ children: [new PageBreak()] });

function createAppendixHeader(text) {
    if (!text) return new Header({ children: [new Paragraph("")] });
    return new Header({
        children: [
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                    top: { style: BorderStyle.NONE },
                    bottom: { style: BorderStyle.NONE },
                    left: { style: BorderStyle.NONE },
                    right: { style: BorderStyle.NONE },
                    insideHorizontal: { style: BorderStyle.NONE },
                    insideVertical: { style: BorderStyle.NONE }
                },
                rows: [
                    new TableRow({
                        children: [
                            new TableCell({
                                width: { size: 80, type: WidthType.PERCENTAGE },
                                children: [new Paragraph("")],
                                borders: {
                                    top: { style: BorderStyle.NONE },
                                    bottom: { style: BorderStyle.NONE },
                                    left: { style: BorderStyle.NONE },
                                    right: { style: BorderStyle.NONE }
                                }
                            }),
                            new TableCell({
                                width: { size: 20, type: WidthType.PERCENTAGE },
                                margins: { top: 100, bottom: 100, left: 100, right: 100 },
                                borders: {
                                    top: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                                    bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                                    left: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                                    right: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
                                },
                                children: [
                                    new Paragraph({
                                        children: [
                                            new TextRun({ text: text, font: "Times New Roman", size: 24 })
                                        ],
                                        alignment: AlignmentType.CENTER,
                                    })
                                ]
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

function createFooter() {
    return new Footer({
        children: [
            new Paragraph({
                children: [
                    new TextRun({
                        children: [PageNumber.CURRENT],
                        font: "Times New Roman",
                        size: 24,
                    })
                ],
                alignment: AlignmentType.CENTER,
            })
        ]
    });
}

const commonPageBorders = {
    pageBorders: {
        display: "allPages",
        top: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 },
        left: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 },
        right: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 24 },
    }
};

function createSection(children, pageNumberFormat = NumberFormat.DECIMAL, pageNumberStart = undefined, appendixText = null) {
    let pageConfig = {
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        borders: commonPageBorders,
        pageNumbers: { formatType: pageNumberFormat }
    };
    if (pageNumberStart !== undefined) {
        pageConfig.pageNumbers.start = pageNumberStart;
    }

    return {
        properties: { page: pageConfig },
        headers: { default: createAppendixHeader(appendixText) },
        footers: { default: createFooter() },
        children: children
    };
}

function createHeading(text, size = 32, bold = true, underline = false, center = true, italic = false) {
    let runProps = { text: text, font: "Times New Roman", size: size, bold: bold, italics: italic };
    if (underline) {
        runProps.underline = {};
    }
    return new Paragraph({
        children: [new TextRun(runProps)],
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { before: 240, after: 240 },
    });
}

function createParagraph(text, bold = false) {
    return new Paragraph({
        children: [
            new TextRun({
                text: text,
                font: "Times New Roman",
                size: 24, // 12pt
                bold: bold,
            }),
        ],
        spacing: { after: 120, line: 360 }, // 1.5 line spacing
        alignment: AlignmentType.JUSTIFIED,
    });
}

function createCodeBlock(code) {
    const lines = code.split("\n");
    const paragraphs = lines.map((line, index) => {
        return new Paragraph({
            children: [
                new TextRun({
                    text: `${index + 1}. ${line}`,
                    font: "Courier New",
                    size: 20, // 10pt
                }),
            ],
        });
    });
    return paragraphs;
}

function getFilesRecursively(dir) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat && stat.isDirectory()) {
            if (file !== 'node_modules' && file !== 'build' && file !== '.git') {
                results = results.concat(getFilesRecursively(filePath));
            }
        } else {
            if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.css') || file.endsWith('.json')) {
                results.push(filePath);
            }
        }
    });
    return results;
}

async function generateReport() {
    let sections = [];

    // SECTION 1: Cover Page (Appendix - A, no page number shown actually, but let's just omit footer or use a different section)
    sections.push({
        properties: { 
            page: { 
                margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
                borders: commonPageBorders,
            }
        },
        headers: { default: createAppendixHeader("Appendix - A") },
        children: [
            createHeading("PROJECT REPORT", 32, true, false, true),
            createHeading("ON", 28, false, false, true, true),
            createHeading("Campuskart: A Centralized E-Commerce Platform", 28, true, false, true),
            createHeading("For Campus Communities With Local Trust", 28, true, false, true),
            createParagraph(""),
            createHeading("Submitted For Partial Fulfilment of Award of", 24, false, false, true),
            createHeading("BACHELOR OF TECHNOLOGY", 28, true, false, true),
            createHeading("IN", 24, false, false, true, true),
            createHeading("COMPUTER SCIENCE AND ENGINEERING", 28, true, false, true),
            createHeading("(2025)", 28, true, false, true),
            createParagraph(""),
            createHeading("BY", 24, false, false, true, true),
            createHeading("Ishita Khare (2101220100055)", 28, true, false, true),
            createHeading("Ishita Rastogi (2101220100056)", 28, true, false, true),
            createParagraph(""),
            createHeading("Under the Guidance", 28, false, false, true, true),
            createHeading("Of", 28, false, false, true, true),
            createHeading("Dr. Pankaj Kumar", 28, true, false, true),
            createParagraph(""),
            createHeading("[ SPACE FOR COLLEGE LOGO ]", 24, false, false, true),
            createHeading("SHRI RAMSWAROOP MEMORIAL COLLEGE", 28, true, false, true),
            createHeading("OF ENGINEERING & MANAGEMENT", 28, true, false, true),
            createHeading("LUCKNOW", 28, true, false, true),
            createHeading("Affiliated to", 28, false, false, true, true),
            createHeading("DR. A.P.J. ABDUL KALAM TECHNICAL", 28, true, false, true),
            createHeading("UNIVERSITY, LUCKNOW", 28, true, false, true),
        ]
    });

    // SECTION 2: Certificate (Appendix - B, Roman ii)
    sections.push(createSection([
        createHeading("DEPARTMENT OF COMPUTER SCIENCE &", 28, true, false, true),
        createHeading("ENGINEERING, SRMCEM", 28, true, false, true),
        createParagraph(""),
        createHeading("CERTIFICATE", 32, true, true, true),
        createParagraph("Certified that the project entitled “Campuskart: A Centralized E-Commerce Platform For Campus Communities With Local Trust” submitted by Ishita Khare [2101220100055] and Ishita Rastogi [2101220100056] in the partial fulfilment of the requirements for the award of the degree of Bachelor of Technology (Computer Science & Engineering) of Dr. APJ Abdul Kalam Technical University (Lucknow), is a record of students own work carried under our supervision and guidance. The project report embodies the results of original work and studies carried out by the students, and the contents do not form the basis for the award of any other degree to the candidate or anybody else."),
        createParagraph(""),
        createParagraph(""),
        createParagraph("Dr. Pankaj Kumar                                                             Dr. Pankaj Kumar", true),
        createParagraph("(Project Guide)                                                                 Head of Department CSE, SRMCEM"),
    ], NumberFormat.LOWER_ROMAN, 2, "Appendix - B"));

    // SECTION 3: Declaration (Appendix - C, Roman iii)
    sections.push(createSection([
        createHeading("DEPARTMENT OF COMPUTER SCIENCE &", 28, true, false, true),
        createHeading("ENGINEERING, SRMCEM", 28, true, false, true),
        createParagraph(""),
        createHeading("DECLARATION", 32, true, true, true),
        createParagraph("We hereby declare that the project entitled “Campuskart: A Centralized E-Commerce Platform For Campus Communities With Local Trust” submitted by us in the partial fulfilment of the requirements for the award of the degree of Bachelor of Technology (Computer Science & Engineering) of Dr. APJ Abdul Kalam Technical University (Lucknow), is record of our own work carried under the supervision and guidance of Dr. Pankaj Kumar, HOD, Computer Science & Engineering."),
        createParagraph("To the best of our knowledge, this project has not been submitted to Dr. APJ Abdul Kalam Technical University (Lucknow) or any other University or Institute for the award of any degree."),
        createParagraph(""),
        createParagraph(""),
        createParagraph("Ishita Khare                                                                       Ishita Rastogi", true),
        createParagraph("2101220100055                                                                   2101220100056", true),
    ], NumberFormat.LOWER_ROMAN, 3, "Appendix - C"));

    // SECTION 4: Acknowledgement (Roman iv)
    sections.push(createSection([
        createHeading("ACKNOWLEDGEMENT", 32, true, true, true),
        createParagraph("We hereby take this opportunity and thank all those related to this project and its making, as a project is never somebody's project alone. It is a combined result of innovation, efforts, guidance, ideas, and inspiration."),
        createParagraph("We would like to thank our Project Guide [HOD] Dr. Pankaj Kumar who guided us throughout the project and helped us by providing the necessary information wherever needed. He helped us in making concepts and encouraged us. We had a wonderful experience while working with him."),
        createParagraph("We feel immense pleasure in expressing our most sincere thanks to our project coordinator Er. Sarika Singh for giving us the opportunity to do this project. It definitely added to our knowledge."),
        createParagraph("In addition, we are grateful to the management of Shri Ramswaroop Memorial College of Engineering and Management, which encouraged us to move in the right direction through which we could achieve to this extent."),
    ], NumberFormat.LOWER_ROMAN, 4, null));

    // SECTION 5: Preface (Roman v)
    sections.push(createSection([
        createHeading("PREFACE", 32, true, true, true),
        createParagraph("This project is divided into several key chapters, each dedicated to a specific aspect of the project:"),
        createParagraph("Introduction: This chapter offers an overview of the project, including its objectives and feasibility.", true),
        createParagraph("Literature Review: Here, we explore previous research, technologies, and platforms relevant to Campuskart platform.", true),
        createParagraph("Proposed Methodology: This section outlines the methodologies utilized in developing Campuskart platform, from initial design to final implementation.", true),
        createParagraph("Results: We present the project outcomes of the Campuskart platform. This section outlines the advantages and limitations of the project.", true),
        createParagraph("Conclusion: This covers the various sets of findings that are derived at the end of the work.", true),
        createParagraph("Future Scope: We explore the advancement of student marketplace platforms, focusing on enhancing accuracy, privacy, and adaptability through cutting-edge technologies. Emphasis is placed on integrating AI and sustainable exchange features to develop robust and secure platform.", true),
        createParagraph("References: A comprehensive compilation of articles, research papers, and online resources referenced throughout the project.", true),
    ], NumberFormat.LOWER_ROMAN, 5, null));

    // SECTION 6: Abstract (Roman vi)
    sections.push(createSection([
        createHeading("ABSTRACT", 32, true, true, true),
        createParagraph("In the evolving landscape of digital commerce solutions, traditional marketplaces often fail to foster genuine connections, trust, and targeted engagement within localized communities like college campuses. Campuskart bridges this gap by offering a dedicated platform tailored for students, faculty, and campus staff to buy, sell, and exchange goods and services efficiently and securely. Powered by modern web technologies, the platform intelligently facilitates local transactions, transforming campus commerce into a seamless and rewarding process."),
        createParagraph("Leveraging a cutting-edge tech stack—including React.js, Express.js, MongoDB, Node.js, and Razorpay integration—Campuskart streamlines buying and selling opportunities in a single platform. By enabling real-time product discovery, interactive features, and transparent buyer-seller interactions, the app enhances engagement while empowering students to showcase items they no longer need or offer services like tutoring and freelance design."),
        createParagraph("Importantly, it fosters trust and transparency by restricting access to verified campus members, helping users avoid scams often prevalent on public marketplaces. Built with security and accessibility at its core, Campuskart integrates robust authentication, Cloudinary for media storage, and intuitive interfaces, ensuring smooth interactions across devices."),
        createParagraph("Future advancements include AI-driven price recommendations, sustainable exchange tracking, and enhanced communication tools, setting the stage for a next-generation campus platform that is meaningful, inclusive, and enriched with local insights. Through technology and community building, Campuskart redefines commerce as an immersive, authentic campus experience."),
    ], NumberFormat.LOWER_ROMAN, 6, null));

    // SECTION 7: Table of Contents (Appendix - D, Roman vii)
    sections.push(createSection([
        createHeading("TABLE OF CONTENTS", 32, true, true, true),
        createParagraph("Topic                                                                                                         Page No.", true),
        createParagraph("Certificate                                                                                                                ii", true),
        createParagraph("Declaration                                                                                                              iii", true),
        createParagraph("Acknowledgement                                                                                                   iv", true),
        createParagraph("Preface                                                                                                                     v", true),
        createParagraph("Abstract                                                                                                                   vi", true),
        createParagraph("Table of Contents                                                                                               vii", true),
        createParagraph("1. INTRODUCTION                                                                                            1", true),
        createParagraph("   1.1 OVERVIEW OF THE PROJECT                                                                  2"),
        createParagraph("   1.2 PROBLEM STATEMENT                                                                            3"),
        createParagraph("   1.3 PROJECT OBJECTIVE                                                                              4"),
        createParagraph("   1.4 PROPOSED MODULES                                                                               5"),
        createParagraph("   1.5 FEASIBILITY STUDY                                                                                6"),
        createParagraph("   1.6 SCOPE OF THE PROJECT                                                                           7"),
        createParagraph("2. LITERATURE REVIEW                                                                                   8", true),
        createParagraph("3. PROPOSED METHODOLOGY                                                                      12", true),
        createParagraph("   3.1 METHODOLOGY USED                                                                             12"),
        createParagraph("   3.2 PROJECT AIM                                                                                            14"),
        createParagraph("   3.3 SOFTWARE & HARDWARE REQUIREMENTS                                       15"),
        createParagraph("   3.4 SOFTWARE SPECIFICATION                                                                  16"),
        createParagraph("   3.5 LANGUAGE SPECIFICATION                                                                  18"),
        createParagraph("   3.6 UML DIAGRAMS                                                                                       20"),
        createParagraph("   3.7 MODULE DESCRIPTION                                                                           25"),
        createParagraph("   3.8 CODING                                                                                                     28"),
        createParagraph("   3.9 CODE EXPLANATION                                                                               60"),
        createParagraph("4. RESULT ANALYSIS AND DISCUSSION                                                      65", true),
        createParagraph("   4.1 TESTING                                                                                                    65"),
        createParagraph("   4.2 SCREENSHOTS                                                                                          68"),
        createParagraph("   4.3 ADVANTAGES                                                                                            70"),
        createParagraph("   4.4 LIMITATIONS                                                                                            72"),
        createParagraph("5. CONCLUSION                                                                                                 74", true),
        createParagraph("6. FUTURE SCOPE OF THE PROJECT                                                            76", true),
        createParagraph("REFERENCES                                                                                                     78", true),
        createParagraph("APPENDICES                                                                                                      80", true),
    ], NumberFormat.LOWER_ROMAN, 7, "Appendix - D"));

    // Main Content Sections (Arabic 1)
    let contentChildren = [
        // CHAPTER 1
        createHeading("CHAPTER-1", 32, true, true, true),
        createHeading("INTRODUCTION", 32, true, true, true),
        createParagraph("The rise of digital e-commerce platforms has revolutionized the way people discover and buy products, becoming a cornerstone of applications ranging from grocery delivery and electronics to fashion and digital goods. Their competence to provide swift, global, and user-friendly purchasing has made them fundamental in environments requiring flexibility and efficiency. However, the growth of user expectations, which more and more focus on localized trust and meaningful campus connections over mere transactions, has revealed significant limitations in conventional e-commerce platforms."),
        createParagraph("These systems, designed to cater to the global masses, experience substantial performance degradation when assigned with catering to a closed, tight-knit community like a college campus. This challenge has demanded the development of community-based commerce platforms capable of maintaining relevance and engagement in a world where localization and community trust have become essential."),
        createParagraph("Campuskart, developed as a project, addresses this significant gap by introducing an innovative approach to campus commerce. By concentrating on a verified student body rather than just external factors, the system achieves robust connection performance despite the division of the current marketplace. This advancement is particularly relevant in settings where trust and proximity are emphasized. Beyond agreement with modern user expectations, the system offers practical applications in robotizing processes such as local discovery, buyer-seller matching, and product verification, replacing faulty manual methods like bulletin boards or unreliable social media groups."),
        
        createHeading("1.1 Overview of the project", 28, true, false, false),
        createParagraph("In today's fast-paced environment, mainstream commerce platforms prioritize volume over community, often resulting in impersonal transactions, high shipping fees, and limited local interaction. These platforms typically cater to everyone, missing opportunities for meaningful campus connections and sustainable resource sharing among students."),
        createParagraph("To transform this fragmented approach, Campuskart presents a Centralized E-Commerce Platform for Campus Communities. This project uses an intuitive interface and localized matching to connect buyers and sellers within the same campus. This personalized approach ensures that each transaction becomes more than just a purchase—it becomes an opportunity for genuine connection and sustainable sharing."),
        
        createHeading("1.2 Problem Statement", 28, true, false, false),
        createParagraph("Traditional e-commerce platforms operate as mere transactional marketplaces, creating significant gaps in the modern campus experience. These platforms ignore the proximity and trust connection that results in meaningful local commerce. This approach has created an elementally distorted ecosystem where user engagement remains un-interactive and superficial."),
        createParagraph("In the time of decreasing attention spans and increased expectations for fast delivery, these platforms fail to capture users' continued interest for small, local needs. Their static interfaces and repetitive browsing experiences lead to quick disengagement, particularly among younger students used to dynamic digital environments."),
        
        createHeading("1.3 Project Objectives", 28, true, false, false),
        createParagraph("The primary objectives and goals of the Campuskart System are:"),
        createParagraph("• To provide an interactive interface to match local buyers with sellers based on campus proximity."),
        createParagraph("• To establish a transparent marketplace where students can offer verified goods with upfront pricing, reducing scams targeting new students."),
        createParagraph("• To encourage a sense of community building by connecting like-minded individuals. Buyers and sellers can form lasting connections."),
        createParagraph("• To provide a platform for sustainable exchange, reducing waste by allowing seniors to pass down books and electronics to juniors."),
        
        createHeading("1.4 Proposed Modules", 28, true, false, false),
        createParagraph("• User Authentication Module: Secure login and registration utilizing JWT and bcrypt for password hashing. Generative AI integration for profile summaries."),
        createParagraph("• Product Listing Module: Allows users to create, read, update, and delete product listings. Includes Cloudinary integration for image uploads."),
        createParagraph("• Search and Filter Module: Advanced querying capabilities based on categories, price ranges, and keywords."),
        createParagraph("• Payment and Checkout Module: Secure transaction handling via Razorpay, ensuring smooth checkout processes."),
        createParagraph("• Order Management Module: Tracking order status, purchase history, and demand forecasting."),
        
        createHeading("1.5 Feasibility Study", 28, true, false, false),
        createParagraph("The feasibility study aims to assess the viability of developing the Campuskart platform, evaluating it from technical, operational, economic, and legal perspectives."),
        createParagraph("Technical Feasibility: The project leverages widely available technologies such as React, Node.js, Express, and MongoDB. These tools are highly compatible, making them technically viable. Integration with Cloudinary and Razorpay ensures reliable functionality."),
        createParagraph("Operational Feasibility: The platform's intuitive interface ensures that users with minimal technical knowledge can navigate it effectively."),
        createParagraph("Economic Feasibility: The project is designed with a sustainable business model. Development costs can be managed by implementing features in phases."),
        
        createHeading("1.6 Scope of the Project", 28, true, false, false),
        createParagraph("The Campuskart platform is designed to address the limitations of conventional systems by creating meaningful connections between campus members. It focuses on facilitating local transactions securely. The system automates discovery and booking processes, provides real-time capabilities, and operates efficiently across multiple devices."),
        PAGE_BREAK,

        // CHAPTER 2
        createHeading("CHAPTER-2", 32, true, true, true),
        createHeading("LITERATURE REVIEW", 32, true, true, true),
        createParagraph("The widespread adoption of specialized marketplaces and the shift away from broad transactional models has significantly impacted traditional commerce platforms. Modern students increasingly seek meaningful local connections and sustainable exchanges, reducing the effectiveness of conventional platforms and necessitating innovative solutions in campus technology."),
        createParagraph("Community-based platforms have emerged as a critical development area, addressing challenges in local economic development and sustainable consumption. This literature survey reviews recent advancements in localized platforms, focusing on methodologies that enhance connection quality."),
        createParagraph("Travel and accommodation technology has been a pivotal tool in global tourism, but the concepts apply directly to local commerce. Early platforms relied on traditional listing methods such as property categorization, location-based filtering, and price comparison systems. These methods assumed transaction-focused user priorities, achieving high conversion rates under controlled conditions. The advent of social media and peer-to-peer networks marked a significant leap forward, enabling more robust community engagement."),
        createParagraph("The ever-evolving digital landscape, however, introduced a formidable challenge: the disconnect between digital platforms and authentic human experiences. Conventional algorithms, designed for massive transactions, displayed interaction rates dropping by 20–50% after initial platform adoption. This significant performance degradation underscored the limitations of existing methodologies in real-world settings where genuine connections became increasingly valued."),
        createParagraph("Data enrichment has emerged as a critical technique for enhancing platform performance. By incorporating trust indicators into existing datasets, researchers can simulate connection scenarios and train models to handle diverse preferences. Interactive interface models have been extensively adapted for discovery experiences. Gamification techniques enhance engagement with content, achieving high interaction rates."),
        PAGE_BREAK,

        // CHAPTER 3
        createHeading("CHAPTER-3", 32, true, true, true),
        createHeading("PROPOSED METHODOLOGY", 32, true, true, true),
        createHeading("3.1 Methodology Used", 28, true, false, false),
        createParagraph("Our project will utilize the Iterative Waterfall Model, which is a project management and software development approach that combines elements of the traditional waterfall model with iterative principles. It is used when the project requirements are well-defined and stable, but there is a need for some flexibility and room for improvement during the development process."),
        createParagraph("\n[ SPACE FOR ITERATIVE WATERFALL MODEL DIAGRAM ]\n", true),
        createParagraph("Feasibility Study: In the Feasibility Study stage, we evaluate whether the project is worth pursuing by analysing its potential benefits, costs, and overall viability.", true),
        createParagraph("Requirement Analysis: During the Requirement Analysis phase, we gather detailed information on what the users need from the system.", true),
        createParagraph("Design: The Design phase involves creating a detailed plan for how the system will work. This includes defining the system's architecture, components, and interfaces.", true),
        createParagraph("Coding: In the Coding phase, the system is built according to the design specifications. This is where the actual software is created.", true),
        createParagraph("Testing: The Testing phase ensures that the software is functioning correctly and meets all the specified requirements.", true),
        createParagraph("Implementation: The Implementation phase involves deploying the software to its live environment and making it available for users.", true),
        
        createHeading("3.2 Project Aim", 28, true, false, false),
        createParagraph("The project Campuskart aims:"),
        createParagraph("1. To design a local platform that works effectively even with trust barriers."),
        createParagraph("2. To implement advanced search and interface technologies."),
        createParagraph("3. To develop a system capable of real-time transaction processing."),
        createParagraph("4. To support high-quality user experiences while maintaining transparency and trust."),
        
        createHeading("3.3 Software and Hardware Requirements", 28, true, false, false),
        createParagraph("Hardware Requirements:", true),
        createParagraph("• Processor: Intel Core i5 or higher"),
        createParagraph("• Memory: 8GB RAM"),
        createParagraph("• Storage: 256 GB (HDD or SSD)"),
        createParagraph("• Operating System: Windows 8 or higher, macOS, Linux"),
        createParagraph("Software Requirements:", true),
        createParagraph("• User Interface: React.js"),
        createParagraph("• Backend: Node.js, Express.js"),
        createParagraph("• Database: MongoDB Atlas"),
        createParagraph("• IDE: VSCode"),
        
        createHeading("3.4 Software Specification", 28, true, false, false),
        createParagraph("1. React.js: A JavaScript library for building user interfaces. Serves as the foundation for building Campuskart's responsive frontend.", true),
        createParagraph("2. Node.js & Express.js: Provides the backend runtime and web framework for handling API routes and business logic.", true),
        createParagraph("3. MongoDB: A NoSQL database that manages data operations for user profiles, product listings, and orders.", true),
        createParagraph("4. Razorpay/Stripe: Payment processing platforms to handle secure financial transactions.", true),
        createParagraph("5. Cloudinary: Handles storage and optimization of product images.", true),
        createParagraph("6. Google Generative AI: Integrated for advanced features like smart descriptions and automated feedback analysis.", true),
        
        createHeading("3.6 UML Diagrams", 28, true, false, false),
        createParagraph("Data Flow Diagram:", true),
        createParagraph("The Data Flow Diagram (DFD) serves as a visual representation of the data flow within the Campuskart Platform, illustrating how information is processed, stored, and retrieved to achieve a community-driven travel experience."),
        createParagraph("\n[ SPACE FOR DATA FLOW DIAGRAM ]\n", true),
        createParagraph("Project Architecture:", true),
        createParagraph("The Project Architecture provides a comprehensive blueprint of the Campuskart Platform, outlining its structural components and their interactions."),
        createParagraph("\n[ SPACE FOR PROJECT ARCHITECTURE DIAGRAM ]\n", true),
        createParagraph("Use Case Diagram:", true),
        createParagraph("The Use Case Diagram captures the platform's key functionalities and user workflows, delineating the roles of Buyers and Sellers."),
        createParagraph("\n[ SPACE FOR USE CASE DIAGRAM ]\n", true),

        createHeading("3.8 Coding", 28, true, false, false),
        createParagraph("This section includes the core source code of the Campuskart platform, covering both frontend React components and backend Node.js controllers.")
    ];

    // Add Code files dynamically
    const serverDir = "c:\\Users\\Lenovo\\Desktop\\Campuskart\\server";
    const clientDir = "c:\\Users\\Lenovo\\Desktop\\Campuskart\\client\\src";
    let codeFiles = [];
    try {
        codeFiles = codeFiles.concat(getFilesRecursively(serverDir));
        codeFiles = codeFiles.concat(getFilesRecursively(clientDir));
    } catch (e) {}

    codeFiles.sort((a, b) => {
        if (a.includes('controller') && !b.includes('controller')) return -1;
        if (!a.includes('controller') && b.includes('controller')) return 1;
        return 0;
    });

    const filesToInclude = codeFiles.slice(0, 100); 

    filesToInclude.forEach(file => {
        try {
            const content = fs.readFileSync(file, 'utf8');
            if (content.trim().length > 0) {
                contentChildren.push(createParagraph(`File: ${path.basename(file)}`, true));
                const codeBlocks = createCodeBlock(content);
                codeBlocks.forEach(p => contentChildren.push(p));
                contentChildren.push(createParagraph(""));
            }
        } catch (e) {}
    });

    // Add Code Explanation
    contentChildren.push(PAGE_BREAK);
    contentChildren.push(createHeading("3.9 Code Explanation", 28, true, false, false));
    contentChildren.push(createParagraph("The codebase is structurally divided into a client-side React application and a server-side Node/Express API."));
    contentChildren.push(createParagraph("Server Controllers: The backend uses controllers to encapsulate business logic. For example, paymentController handles Razorpay integration securely verifying signatures. authController handles JWT issuance and bcrypt hashing for passwords.", true));
    contentChildren.push(createParagraph("Database Models: Mongoose schemas strictly define the shape of documents, ensuring data integrity for listings, users, and orders.", true));
    contentChildren.push(createParagraph("Client Components: React functional components leverage hooks (useState, useEffect) to manage local state and side-effects. Axios is utilized for making HTTP requests to the backend API.", true));

    // CHAPTER 4
    contentChildren.push(PAGE_BREAK);
    contentChildren.push(createHeading("CHAPTER-4", 32, true, true, true));
    contentChildren.push(createHeading("RESULT ANALYSIS AND DISCUSSION", 32, true, true, true));
    
    contentChildren.push(createHeading("4.1 Testing", 28, true, false, false));
    contentChildren.push(createParagraph("Testing is a pivotal phase in the development of the Campuskart Platform, ensuring that the system performs reliably and accurately in real-world scenarios where students seek authentic local experiences. The testing process evaluates the platform's ability to facilitate seamless booking, and operate effectively."));
    contentChildren.push(createParagraph("Unit Testing: Unit testing was conducted to validate the functionality of individual modules within the system. Each component, such as the User Authentication module and Payment System, was tested in isolation.", true));
    contentChildren.push(createParagraph("Integration Testing: Integration testing was performed to evaluate the interactions between different modules, ensuring seamless data flow and interoperability.", true));
    contentChildren.push(createParagraph("System Testing: System Testing was conducted to assess the overall functionality of the Platform as a complete unit. This testing phase involved deploying the system in a simulated real-world environment.", true));
    
    contentChildren.push(createHeading("4.2 Screenshots", 28, true, false, false));
    contentChildren.push(createParagraph("\n[ SPACE FOR SCREENSHOT: SIGN UP PAGE ]\n", true));
    contentChildren.push(createParagraph("Figure 4.2.1 SignUp Form", true));
    contentChildren.push(createParagraph(""));
    contentChildren.push(createParagraph("\n[ SPACE FOR SCREENSHOT: LOGIN PAGE ]\n", true));
    contentChildren.push(createParagraph("Figure 4.2.2 Login Page", true));
    contentChildren.push(createParagraph(""));
    contentChildren.push(createParagraph("\n[ SPACE FOR SCREENSHOT: PRODUCT LISTING DASHBOARD ]\n", true));
    contentChildren.push(createParagraph("Figure 4.2.3 Product Listing Dashboard", true));
    contentChildren.push(createParagraph(""));
    contentChildren.push(createParagraph("\n[ SPACE FOR SCREENSHOT: CHECKOUT PROCESS ]\n", true));
    contentChildren.push(createParagraph("Figure 4.2.4 Checkout Process", true));

    contentChildren.push(createHeading("4.3 Advantages", 28, true, false, false));
    contentChildren.push(createParagraph("1. Accurate Matching Based on User Preferences: The system allows targeted searches for campus-specific goods.", true));
    contentChildren.push(createParagraph("2. Real-time Performance: The platform is optimized for real-time performance, enabling rapid product discovery.", true));
    contentChildren.push(createParagraph("3. Cost Effectiveness: Operates on standard web infrastructure without requiring specialized equipment.", true));
    contentChildren.push(createParagraph("4. Privacy-Conscious Design: Prioritizes the security of user data with robust authentication.", true));

    contentChildren.push(createHeading("4.4 Limitations", 28, true, false, false));
    contentChildren.push(createParagraph("1. Reduced Accuracy in Regions with Limited Data: The platform struggles with new campuses lacking an established user base.", true));
    contentChildren.push(createParagraph("2. Basic Analytics: Currently lacks advanced reporting features for top sellers.", true));
    
    // CHAPTER 5
    contentChildren.push(PAGE_BREAK);
    contentChildren.push(createHeading("CHAPTER-5", 32, true, true, true));
    contentChildren.push(createHeading("CONCLUSION", 32, true, true, true));
    contentChildren.push(createParagraph("In conclusion, the Campuskart Platform represents a significant advancement in campus commerce technology, addressing the fundamental challenge of meaningful local connections. It contributes to the evolution of social platforms by demonstrating a practical, reliable, and intuitive solution that balances technological innovation with students' needs."));
    contentChildren.push(createParagraph("The platform delivers several practical benefits, including the automation of local buying and selling, which eliminates the uncertainty often associated with public marketplaces. Its cost-effective design, relying on standard web technologies, makes it accessible. The privacy-conscious approach ensures user safety."));
    contentChildren.push(createParagraph("While the system performs effectively, it faces limitations such as critical mass requirements in new regions. The platform aligns with global trends in sustainable local commerce, offering a sophisticated solution that supports genuine human interaction."));
    
    // CHAPTER 6
    contentChildren.push(PAGE_BREAK);
    contentChildren.push(createHeading("CHAPTER-6", 32, true, true, true));
    contentChildren.push(createHeading("FUTURE SCOPE OF THE PROJECT", 32, true, true, true));
    contentChildren.push(createParagraph("1. Improving Connectivity Adaptability: Future work will focus on integrating advanced offline capabilities or progressive web app features.", true));
    contentChildren.push(createParagraph("2. Expanding Geographic Coverage: Strategic expansion plans to include multi-campus integrations.", true));
    contentChildren.push(createParagraph("3. Adding Advanced Safety Features: Reinforced verification and monitoring capabilities.", true));
    contentChildren.push(createParagraph("4. Upgrading Personalization: AI-driven personalized product recommendations based on browsing history.", true));
    
    // REFERENCES
    contentChildren.push(PAGE_BREAK);
    contentChildren.push(createHeading("REFERENCES", 32, true, true, true));
    contentChildren.push(createParagraph("[1] Node.js Documentation, 'Node.js v18.x API Reference' (2024)."));
    contentChildren.push(createParagraph("[2] React Documentation, 'React - A JavaScript library for building user interfaces' (2024)."));
    contentChildren.push(createParagraph("[3] MongoDB Documentation, 'MongoDB Manual' (2024)."));
    contentChildren.push(createParagraph("[4] Express.js Documentation, 'Fast, unopinionated, minimalist web framework for Node.js' (2024)."));
    contentChildren.push(createParagraph("[5] Razorpay API Reference, 'Razorpay API Documentation' (2024)."));
    contentChildren.push(createParagraph("[6] Google Generative AI Documentation, 'Google AI Studio API Reference' (2024)."));

    sections.push(createSection(contentChildren, NumberFormat.DECIMAL, 1, null));

    const doc = new Document({ sections: sections });

    Packer.toBuffer(doc).then((buffer) => {
        fs.writeFileSync("C:\\Users\\Lenovo\\Desktop\\Campuskart_Project_Report_Exact.docx", buffer);
        console.log("Document created successfully at C:\\Users\\Lenovo\\Desktop\\Campuskart_Project_Report_Exact.docx");
    });
}

generateReport();
