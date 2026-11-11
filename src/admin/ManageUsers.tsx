import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';
export default function ManageUsers() {
  return (
    <>
      <Navbar />
      <main className="page">
        <div className="eyebrow">ADMIN MANAGEMENT</div>
        <h1>
          Manage <span>users.</span>
        </h1>
        <p className="subheading">Review and maintain platform users records.</p>
        <section className="panel table-panel">
          <div className="table-title">
            <h3>All Users</h3>
            <button
              className="button small"
              onClick={() => alert('Connect this action to the backend API.')}
            >
              Add new
            </button>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Aarav Sharma</td>
                  <td>aarav@example.com</td>
                  <td>06 Nov 2026</td>
                  <td>Active</td>
                </tr>
                <tr>
                  <td>Meera Kapoor</td>
                  <td>meera@example.com</td>
                  <td>05 Nov 2026</td>
                  <td>Active</td>
                </tr>
                <tr>
                  <td>Rohan Verma</td>
                  <td>rohan@example.com</td>
                  <td>02 Nov 2026</td>
                  <td>Active</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
