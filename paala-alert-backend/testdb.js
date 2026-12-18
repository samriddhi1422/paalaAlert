
const { ListTablesCommand } = require("@aws-sdk/client-dynamodb");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");

const client = new DynamoDBClient({
    region: "ap-southeast-2"
});

async function testConnection() {
    try {
        const result = await client.send(
            new ListTablesCommand({})
        );

        console.log("AWS DynamoDB connected!");
        console.log("Available tables:", result.TableNames);

    } catch (error) {
        console.error("Connection failed:", error.message);
    }
}

testConnection();
