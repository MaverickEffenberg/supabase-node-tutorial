import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
)

async function insertStudent() {
 const { data, error } = await supabase
 .from('students')
 .insert([
 { name: 'Andi', major: 'Informatika', gpa: 3.8 },
 { name: 'Budi', major: 'Sistem Informasi', gpa: 3.6
},
 ])
 .select()

 if (error) console.error('Insert error:', error)
 else console.log('Data inserted:', data)
}
//insertStudent()


async function getStudents() {
    const { data, error } = await supabase
        .from('students')
        .select('*')

    if (error) {
        console.error('Read failed:', error.message)
        return
    }

    console.log('Students:')
    console.log(data)
}

//getStudents()

async function updateStudent() {
    const { data, error } = await supabase
        .from('students')
        .update({
            gpa: 3.90
        })
        .eq('id', 1)
        .select()

    if (error) {
        console.error('Update failed:', error.message)
        return
    }

    console.log('Student updated!')
    console.log(data)
}

//updateStudent()

async function deleteStudent() {
    const { data, error } = await supabase
        .from('students')
        .delete()
        .eq('id', 1)
        .select()

    if (error) {
        console.error('Delete failed:', error.message)
        return
    }

    console.log('Student deleted!')
    console.log(data)
}

//deleteStudent()

async function sortStudents() {
    const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('gpa', { ascending: false })

    if (error) {
        console.error('Sort failed:', error.message)
        return
    }

    console.log('Students sorted by GPA:')
    console.log(data)
}

sortStudents()

async function filterStudents() {
    const { data, error } = await supabase
        .from('students')
        .select('*')
        .gte('gpa', 3.50)

    if (error) {
        console.error('Filter failed:', error.message)
        return
    }

    console.log('Students with GPA >= 3.50:')
    console.log(data)
}

filterStudents()