## This is a [ToDoList App](https://tackl.vercel.app/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).


<img src='./imgs/app-with-sidebar.png' width='50%' height='50px' />
<br/>
<img src='./imgs/app-main-page.png' width='50%' height='50px' />

## Things you can do
- Click the `+` button (or hit `Enter`) to add a task.
- Click the red trash icon to delete a task.
- Click the checkmark to mark a task as done.
- Play around with the app.

## Technologies Used
- NextJS
- TailwindCSS
- MongoDB
- Better-Auth

## Core Functionality
- Accountability buddy feature.
- Limit number of tasks to 7 from server side (Don't trust client)
- Tasks delete at the end of the day.How to automatically delete data from MongoDB at the end of the day.
- Invite a friend
- You can see their tasks, they can see your tasks

Design
- Task suggestions the way Google does search suggestions and AI text suggestion and completion if u press tab

## To-Do
-- [ ] Let the pair create tasks and see each others tasks

## Notes
- Would like sth like a websocket connection where changes to notification state in the client affects db notifications and changes to db notifications affect notification state in client

- Notify you anywhere and everywhere.