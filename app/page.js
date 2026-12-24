import Link from 'next/link';
import SearchForm from '../components/SearchForm';
import Plans from '../components/Plans';
import { CATS } from '../lib/supabase';

export default function Home() {
  const categories = CATS.slice(0, 6);

  return (
    <main style={{
      minHeight: '100vh',
      background: '#080B14',
      color: '#F5F7FF',
      overflow: 'hidden'
    }}>

      <section style={{
        textAlign: 'center',
        padding: '100px 20px 85px',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,.25), transparent 65%)'
      }}>
        <span style={{
          display: 'inline-block',
          padding: '9px 18px',
          border: '1px solid rgba(167,139,250,.35)',
          borderRadius: '30px',
          color: '#C4B5FD',
          background: 'rgba(139,92,246,.1)',
          fontSize: '12px',
          fontWeight: 700,
          marginBottom: '25px'
        }}>
          ✦ THE UNION BUSINESS NETWORK
        </span>

        <h1 style={{
          fontSize: 'clamp(38px,7vw,76px)',
          lineHeight: 1.1,
          fontWeight: 800,
          letterSpacing: '-2.5px',
          maxWidth: '900px',
          margin: '0 auto 22px'
        }}>
          Discover Local.
          <br />
          Connect{' '}
          <span style={{
            background: 'linear-gradient(90deg,#A78BFA,#22D3EE)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Globally.
          </span>
        </h1>

        <p style={{
          color: '#9AA4B2',
          fontSize: '17px',
          maxWidth: '620px',
          margin: '0 auto 35px',
          lineHeight: 1.8
        }}>
          Discover businesses, explore opportunities and
          connect with the people building your community.
          Everything starts with one connection.
        </p>

        <div style={{
          maxWidth: '700px',
          margin: '0 auto',
          padding: '20px',
          background: 'rgba(20,27,43,.85)',
          border: '1px solid #303B50',
          borderRadius: '18px',
          boxShadow: '0 20px 70px rgba(0,0,0,.3)'
        }}>
          <SearchForm />
        </div>

        <p style={{
          color: '#8792A5',
          marginTop: '20px',
          fontSize: '13px'
        }}>
          Discover businesses. Build connections. Grow together.
        </p>
      </section>

      <section style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '65px 20px'
      }}>
        <h2 style={{
          fontSize: '30px',
          fontWeight: 800,
          marginBottom: '10px'
        }}>
          Explore Categories
        </h2>

        <p style={{color: '#9AA4B2'}}>
          Find the services and businesses you're looking for.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
          gap: '15px',
          marginTop: '30px'
        }}>
          {categories.map((category, index) => (
            <div key={index} style={{
              background: 'linear-gradient(145deg,#171F32,#101725)',
              border: '1px solid #29354A',
              borderRadius: '14px',
              padding: '25px 15px',
              textAlign: 'center',
              color: '#F5F7FF'
            }}>
              <div style={{
                fontSize: '26px',
                color: '#A78BFA',
                marginBottom: '10px'
              }}>
                ✧
              </div>

              <strong>
                {typeof category === 'string'
                  ? category
                  : category.name || category.title || category.label}
              </strong>
            </div>
          ))}
        </div>
      </section>

      <section style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '65px 20px'
      }}>
        <h2 style={{
          fontSize: '30px',
          fontWeight: 800,
          marginBottom: '10px'
        }}>
          Grow With Union
        </h2>

        <p style={{color: '#9AA4B2'}}>
          Find the right way to grow your business.
        </p>

        <div style={{marginTop: '30px'}}>
          <Plans />
        </div>
      </section>

      <footer style={{
        textAlign: 'center',
        padding: '45px 20px',
        background: '#05070D',
        borderTop: '1px solid #273244',
        color: '#9AA4B2'
      }}>
        <h2 style={{
          color: '#F5F7FF',
          fontSize: '24px',
          marginBottom: '10px'
        }}>
          UNION
        </h2>

        <p>
          Discover. Connect. Grow.
        </p>

        <p style={{
          marginTop: '20px',
          fontSize: '12px'
        }}>
          © {new Date().getFullYear()} Union. All rights reserved.
        </p>
      </footer>

    </main>
  );
}