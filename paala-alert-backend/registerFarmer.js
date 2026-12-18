
const { randomUUID } = require("crypto");

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  PutCommand,
} = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-southeast-2",
});

const db = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "PaalAlertData";

exports.handler = async (event) => {
  try {
    const body =
      typeof event.body === "string"
        ? JSON.parse(event.body)
        : event.body || {};

    const {
      name,
      mobile,
      village,
      district,
      state,
      crops,
      alertTime,
    } = body;

    // Validate required fields
    if (
      !name?.trim() ||
      !/^\d{10}$/.test(mobile || "") ||
      !village?.trim() ||
      !district ||
      !Array.isArray(crops) ||
      crops.length === 0 ||
      !["evening", "morning", "both"].includes(alertTime)
    ) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          success: false,
          message: "Invalid or missing farmer details.",
        }),
      };
    }

    const farmerId = randomUUID();
    const timestamp = new Date().toISOString();

    const farmer = {
      PK: `FARMER#${farmerId}`,
      SK: "PROFILE",
      farmerId,
      name: name.trim(),
      mobile,
      state: state || "IN26",
      district,
      village: village.trim(),
      crops,
      alertTime,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: farmer,
      })
    );

    return {
      statusCode: 201,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        success: true,
        message: "Farmer registered successfully!",
        farmerId,
      }),
    };
  } catch (error) {
    console.error("Registration error:", error);

    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        success: false,
        message: "Unable to register farmer.",
      }),
    };
  }
};
