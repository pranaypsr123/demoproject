import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';

const About = () => {
  return (
    <Container className="mt-4">
      <Row>
        <Col md={12}>
          <h1 className="mb-4">About MovieStream</h1>
          <Card>
            <Card.Body>
              <Card.Text>
                Welcome to MovieStream, your premier destination for streaming the latest 
                and greatest movies from around the world. Our platform offers a vast 
                collection of films across multiple genres, ensuring there's something 
                for everyone.
              </Card.Text>
              
              <h4 className="mt-4">Our Mission</h4>
              <Card.Text>
                To provide high-quality, accessible entertainment to movie lovers everywhere, 
                while supporting the film industry and fostering a community of cinema enthusiasts.
              </Card.Text>
              
              <h4 className="mt-4">Features</h4>
              <ul>
                <li>Extensive library of movies across all genres</li>
                <li>High-definition streaming</li>
                <li>Personalized recommendations</li>
                <li>Create and manage your watchlist</li>
                <li>Search and filter functionality</li>
                <li>Regular updates with new releases</li>
              </ul>
              
              <h4 className="mt-4">Contact Us</h4>
              <Card.Text>
                Email: support@moviestream.com<br />
                Phone: +1 (555) 123-4567<br />
                Address: 123 Movie Lane, Hollywood, CA 90210
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default About;