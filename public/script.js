const API_URL = '/api/students'
const tableBody = document.getElementById('studentTable')
const studentForm = document.getElementById('studentForm')
const submitBtn = document.getElementById('submitBtn')
const idInput = document.getElementById('studentId')
const authPanel = document.getElementById('authPanel')
const studentPanel = document.getElementById('studentPanel')
const authStatus = document.getElementById('authStatus')
const appStatus = document.getElementById('appStatus')

let supabase
let currentSession
let studentsChannel

function showAuthStatus(message, isError = true) {
  authStatus.textContent = message
  authStatus.classList.toggle('text-red-600', isError)
  authStatus.classList.toggle('text-green-600', !isError)
}

function showAppStatus(message, isError = false) {
  appStatus.textContent = message
  appStatus.classList.toggle('text-red-600', isError)
  appStatus.classList.toggle('text-gray-600', !isError)
}

async function apiRequest(url, options = {}) {
  if (!currentSession) throw new Error('Please sign in again.')

  const headers = new Headers(options.headers)
  headers.set('Authorization', `Bearer ${currentSession.access_token}`)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(url, { ...options, headers })
  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    throw new Error(result.error || `Request failed (${response.status})`)
  }

  return response.status === 204 ? null : response.json()
}

function appendCell(row, value) {
  const cell = document.createElement('td')
  cell.className = 'border p-2'
  cell.textContent = value
  row.appendChild(cell)
  return cell
}

function renderTable(students) {
  tableBody.replaceChildren()

  students.forEach((student) => {
    const row = document.createElement('tr')
    appendCell(row, student.id).classList.add('text-center')
    appendCell(row, student.name)
    appendCell(row, student.major)
    appendCell(row, student.gpa).classList.add('text-center')

    const actions = appendCell(row, '')
    actions.classList.add('text-center', 'space-x-2')

    const editButton = document.createElement('button')
    editButton.type = 'button'
    editButton.textContent = 'Edit'
    editButton.className = 'bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600'
    editButton.addEventListener('click', () => editStudent(student))
    actions.appendChild(editButton)

    const deleteButton = document.createElement('button')
    deleteButton.type = 'button'
    deleteButton.textContent = 'Delete'
    deleteButton.className = 'bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600'
    deleteButton.addEventListener('click', () => deleteStudent(student.id))
    actions.appendChild(deleteButton)

    tableBody.appendChild(row)
  })
}

async function fetchStudents() {
  try {
    renderTable(await apiRequest(API_URL))
    showAppStatus('Students are up to date.')
  } catch (error) {
    showAppStatus(error.message, true)
  }
}

function editStudent(student) {
  idInput.value = student.id
  document.getElementById('name').value = student.name
  document.getElementById('major').value = student.major
  document.getElementById('gpa').value = student.gpa
  submitBtn.textContent = 'Update Student'
  submitBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700')
  submitBtn.classList.add('bg-yellow-500', 'hover:bg-yellow-600')
}

function resetForm() {
  idInput.value = ''
  studentForm.reset()
  submitBtn.textContent = 'Add Student'
  submitBtn.classList.remove('bg-yellow-500', 'hover:bg-yellow-600')
  submitBtn.classList.add('bg-blue-600', 'hover:bg-blue-700')
}

async function deleteStudent(id) {
  if (!window.confirm('Delete this student?')) return

  try {
    await apiRequest(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' })
    await fetchStudents()
  } catch (error) {
    showAppStatus(error.message, true)
  }
}

async function stopRealtime() {
  if (!studentsChannel) return

  const channel = studentsChannel
  studentsChannel = undefined
  await supabase.removeChannel(channel)
}

async function startRealtime() {
  await stopRealtime()
  if (!currentSession) return

  studentsChannel = supabase
    .channel('students-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'students' },
      () => fetchStudents()
    )
    .subscribe((status, error) => {
      if (status === 'SUBSCRIBED') {
        showAppStatus('Realtime updates connected.')
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        showAppStatus(error?.message || 'Realtime failed. Check the table publication and RLS policies.', true)
      }
    })
}

function updateSession(session) {
  currentSession = session
  authPanel.hidden = Boolean(session)
  studentPanel.hidden = !session
  authStatus.textContent = ''

  if (!session) {
    tableBody.replaceChildren()
    showAppStatus('')
    void stopRealtime()
    return
  }

  document.getElementById('userEmail').textContent = session.user.email || ''
  void fetchStudents()
  void startRealtime()
}

document.getElementById('authForm').addEventListener('submit', async (event) => {
  event.preventDefault()
  showAuthStatus('')

  try {
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) showAuthStatus(error.message)
  } catch (error) {
    showAuthStatus(error.message)
  }
})

document.getElementById('signUpBtn').addEventListener('click', async () => {
  showAuthStatus('')

  const email = document.getElementById('email').value
  const password = document.getElementById('password').value
  if (!email || password.length < 6) {
    showAuthStatus('Enter an email and a password with at least 6 characters.')
    return
  }

  try {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) {
      showAuthStatus(error.message)
    } else if (!data.session) {
      showAuthStatus('Check your email to confirm your account, then sign in.', false)
    }
  } catch (error) {
    showAuthStatus(error.message)
  }
})

document.getElementById('signOutBtn').addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut()
  if (error) showAppStatus(error.message, true)
})

studentForm.addEventListener('submit', async (event) => {
  event.preventDefault()

  const id = idInput.value
  const student = {
    name: document.getElementById('name').value,
    major: document.getElementById('major').value,
    gpa: Number(document.getElementById('gpa').value),
  }

  try {
    await apiRequest(id ? `${API_URL}/${encodeURIComponent(id)}` : API_URL, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(student),
    })
    resetForm()
    await fetchStudents()
  } catch (error) {
    showAppStatus(error.message, true)
  }
})

async function initialize() {
  try {
    const configResponse = await fetch('/api/config')
    if (!configResponse.ok) throw new Error('Could not load Supabase configuration.')

    const { supabaseUrl, supabaseKey } = await configResponse.json()
    supabase = window.supabase.createClient(supabaseUrl, supabaseKey)

    supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => updateSession(session), 0)
    })

    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    updateSession(data.session)
  } catch (error) {
    showAuthStatus(error.message)
  }
}

initialize()
