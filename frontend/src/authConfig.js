
import { Amplify } from "aws-amplify";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: "ap-southeast-2_MddU3lKHY",
      userPoolClientId: "2a8182u5q4nq5rcodsdnpg7m34",
      loginWith: {
        phone: true,
      },
    },
  },
});
