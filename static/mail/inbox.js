document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email(rec, sub, bod) {

  // Log a message to confirm the function is called
  console.log("compose_email function called");

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';
  document.querySelector('#content-view').style.display = 'none';

  // Clear out composition fields
  // document.querySelector('#compose-recipients').value = rec || '';
  // document.querySelector('#compose-subject').value = sub || '';
  // document.querySelector('#compose-body').value = bod || '';

  document.querySelector('#compose-form').addEventListener('submit', (e) => {
    e.preventDefault();
    console.log("yo yo yo yo");

  // Fetch form input values
  const recipients = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value
  const body = document.querySelector('#compose-body').value

  recipients = rec || '';
  subject = sub || '';
  bod = bod || '';

  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
      recipients: recipients,
      subject: subject,
      body: body
    })
  })
  .then(response => response.json())
  .then(result => {
      // Print result
      console.log(result);

      load_mailbox('sent');
  });
  }); 

}

function load_mailbox(mailbox) {

  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#content-view').style.display = 'none';

  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  fetch(`/emails/${mailbox}`)
  // Handling the HTTP response 
  // response - Response object from fetch request
  // Returns a promise that resothey should be taken to the email compositionlves with the result of parsing 
  // parse the response body as JSON
  .then(response => response.json())

  // Handling the JSON data.
  .then(emails => {

    // Print emails
    console.log(emails);

    emails.forEach(email => {
      // console.log('Email archived in load_mailbox:', email.archived); // Verify the change
      addPost(email, mailbox);
    });
  }); 
}

function addPost(email, mailbox) {

  const post = document.createElement('div');
  post.className = 'post';
  
  if (email.read === true) {
    post.style.backgroundColor = 'gray';
  }
  else {
    post.style.backgroundColor = 'white';
  }


  // Left ==> To: recipient
  let receiver = '';
  email.recipients.forEach(recipient =>
    receiver += `To: ${recipient}`
  );

  // Left ==> Bold Sender
  const sender = `<b>${email.sender}</b>`;

  // Middle ==> Bold Subject - normal Body
  const mid = `<b>${email.subject}</b> - ${email.body}`

  // Right ==> Date (sort - latest first)
  const date = email.timestamp;

  // Create the button as a DOM element
  let archiveBtn = document.createElement('button');
  archiveBtn.className = 'btn btn-sm btn-outline-primary';
  archiveBtn.textContent = 'A';

  // Create the button as a DOM element
  let UnarchiveBtn = document.createElement('button');
  UnarchiveBtn.className = 'btn btn-sm btn-outline-primary';
  UnarchiveBtn.textContent = 'U';

  if (mailbox === 'sent') {
    post.innerHTML = receiver + mid + date;
  }
  else if (mailbox === 'inbox') {
    post.innerHTML = sender + mid + date;
    post.appendChild(archiveBtn)
  }
  else if (mailbox === 'archive') {
    post.innerHTML = sender + mid + date;
    post.appendChild(UnarchiveBtn)
  }


  post.addEventListener('click', () => {
    console.log('Post clicked');
    viewEmail(email.id)
  }
 
  );

  archiveBtn.addEventListener('click', (e) => {

    e.stopPropagation(); // Prevent the post click event from triggerin
    // console.log('Archive button clicked');
    // email.archived = true;

    fetch(`/emails/${email.id}`, {
      method: 'PUT',
      body: JSON.stringify({
          archived: true
      })
    })
    
    // console.log('Email archived status:', email.archived); // Verify the change
    load_mailbox('inbox')

  })

  UnarchiveBtn.addEventListener('click', (e) => {

    e.stopPropagation(); // Prevent the post click event from triggerin
    // console.log('Unarchive button clicked');
    // email.archived = false;

    fetch(`/emails/${email.id}`, {
      method: 'PUT',
      body: JSON.stringify({
          archived: false
      })
    })

    load_mailbox('inbox')

  })

  // Add post to DOM
  document.querySelector('#emails-view').append(post);
}

function viewEmail (id) {

  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
      // Print email
      console.log(email);

      // ... do something else with email ...

      // Show the mailbox and hide other views
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector('#content-view').style.display = 'block';

    const sender = `<b>${email.sender}</b><br>`;
    const subject = `<br><b>${email.subject}</b><br>`;
    const time = `${email.timestamp}<br>`;
    const body = `${email.body}<br>`;

    let receiver = '';
    email.recipients.forEach(recipient =>
      receiver += `To: ${recipient}`
    );

    let reply = document.createElement('button');
    reply.className = 'btn btn-sm btn-outline-primary';
    reply.textContent = 'Reply';

    contents = document.querySelector('#content-view');
    contents.innerHTML = sender + receiver + subject + time + body;
    contents.appendChild(reply);

    reply.addEventListener('click', (e) => {
      e.stopPropagation();
      const rec = document.querySelector('#compose-recipients').value = `${email.sender}`;
      let sub;
      if (email.subject.substring(0, 3) === "Re:") {
        sub = `${email.subject}`;
      }else {
        sub = `Re: ${email.subject}`;
      }
      document.querySelector('#compose-subject').value = sub;
      const bod = document.querySelector('#compose-body').value = `On ${email.timestamp} ${email.sender} wrote: ${email.body}`;
      compose_email(rec, sub, bod);
    })

    // Mark as read
    fetch(`/emails/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
          read: true
      })
    })

  });
}

