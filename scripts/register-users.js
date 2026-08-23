const TOTAL_USERS = 1000;

const REGISTER_URL = "http://localhost:80/api/users/register";

async function createUsers() {
  let successful = 0;
  let failed = 0;

  for (let i = 1; i <= TOTAL_USERS; i++) {
    const id = String(i).padStart(4, "0");

    const user = {
      name: `Stress User ${id}`,
      username: `stressuser${id}`,
      email: `stressuser${id}@example.com`,
      password: "123@123",
    };

    try {
      const response = await fetch(REGISTER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      const data = await response.json();

      if (response.ok) {
        successful++;
        console.log(
          `[${i}/${TOTAL_USERS}] Created: ${user.username}`
        );
      } else {
        failed++;
        console.log(
          `[${i}/${TOTAL_USERS}] FAILED: ${user.username}`,
          response.status,
          data
        );
      }
    } catch (error) {
      failed++;
      console.log(
        `[${i}/${TOTAL_USERS}] ERROR: ${user.username}`,
        error.message
      );
    }
  }

  console.log("Registration complete");
  console.log(`Successful: ${successful}`);
  console.log(`Failed:     ${failed}`);
}

createUsers();