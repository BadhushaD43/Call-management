# Call-management

Call management app with role-based login.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Task Import/Export

The admin dashboard supports assigning call tasks via Excel spreadsheet.

Go to the Admin Dashboard -> **Import Tasks (Excel)** and select a `.xlsx` or `.xls` file. The first sheet should contain a header row with columns such as:

```text
Employee ID, Employee Name, Customer Name, Phone Number, Customer Address, Extra Details, Call Type, Duration, Status, Description
```

Each row will be turned into a task record. Admins can also create tasks manually from the admin dashboard and assign them directly to an employee. Employees only see tasks assigned to them when they log in.

The system also tracks an "In Progress" status; employees can update task status from their dashboard and admins can filter or report on it. Reports can still be exported as Excel from the same screen via the "Export Report" button.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in development mode.

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page reloads when you make changes. You may also see lint errors in the console.

### `npm test`

Launches the test runner in interactive watch mode.

See the [Create React App testing documentation](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.

React is bundled in production mode and the build is optimized for best performance.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you cannot go back.**

This command removes the single build dependency and copies the configuration files and transitive dependencies into the project so you have full control over them.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
