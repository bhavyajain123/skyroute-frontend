import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';
export default function ManageRoutes() {
  return (
    <>
      <Navbar />
      <main className="page">
        <div className="eyebrow">ADMIN MANAGEMENT</div>
        <h1>
          Manage <span>routes.</span>
        </h1>
        <p className="subheading">Review and maintain platform routes records.</p>
        <section className="panel table-panel">
          <div className="table-title">
            <h3>All Routes</h3>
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
                  <th>Origin</th>
                  <th>Destination</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>New Delhi</td>
                  <td>Mumbai</td>
                  <td>2h 10m</td>
                  <td>Active</td>
                </tr>
                <tr>
                  <td>New Delhi</td>
                  <td>Bengaluru</td>
                  <td>2h 45m</td>
                  <td>Active</td>
                </tr>
                <tr>
                  <td>Mumbai</td>
                  <td>Goa</td>
                  <td>1h 15m</td>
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
