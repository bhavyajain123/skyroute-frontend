import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';
export default function ManageAirlines() {
  return (
    <>
      <Navbar />
      <main className="page">
        <div className="eyebrow">ADMIN MANAGEMENT</div>
        <h1>
          Manage <span>airlines.</span>
        </h1>
        <p className="subheading">Review and maintain platform airlines records.</p>
        <section className="panel table-panel">
          <div className="table-title">
            <h3>All Airlines</h3>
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
                  <th>Airline</th>
                  <th>Type</th>
                  <th>Destinations</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>IndiGo</td>
                  <td>Low-cost</td>
                  <td>90+</td>
                  <td>Active</td>
                </tr>
                <tr>
                  <td>Air India</td>
                  <td>Full-service</td>
                  <td>100+</td>
                  <td>Active</td>
                </tr>
                <tr>
                  <td>Vistara</td>
                  <td>Full-service</td>
                  <td>50+</td>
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
