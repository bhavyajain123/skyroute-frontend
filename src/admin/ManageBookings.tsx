import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';
export default function ManageBookings() {
  return (
    <>
      <Navbar />
      <main className="page">
        <div className="eyebrow">ADMIN MANAGEMENT</div>
        <h1>
          Manage <span>bookings.</span>
        </h1>
        <p className="subheading">Review and maintain platform bookings records.</p>
        <section className="panel table-panel">
          <div className="table-title">
            <h3>All Bookings</h3>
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
                  <th>Reference</th>
                  <th>Passenger</th>
                  <th>Route</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>SR204891</td>
                  <td>Aarav Sharma</td>
                  <td>DEL → BOM</td>
                  <td>Confirmed</td>
                </tr>
                <tr>
                  <td>SR204892</td>
                  <td>Meera Kapoor</td>
                  <td>BOM → BLR</td>
                  <td>Confirmed</td>
                </tr>
                <tr>
                  <td>SR204893</td>
                  <td>Rohan Verma</td>
                  <td>DEL → GOI</td>
                  <td>Pending</td>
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
