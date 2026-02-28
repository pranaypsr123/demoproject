import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-dark text-light mt-5 py-4">
      <Container>
        <Row>
          <Col md={4}>
            <h5>MovieStream</h5>
            <p>Your ultimate destination for streaming the latest movies online.</p>
          </Col>
          <Col md={4}>
            <h5>Quick Links</h5>
            <ul className="list-unstyled">
              <li><a href="/" className="text-light">Home</a></li>
              <li><a href="/add-movie" className="text-light">Add Movie</a></li>
              <li><a href="/about" className="text-light">About Us</a></li>
              <li><a href="/contact" className="text-light">Contact</a></li>
            </ul>
          </Col>
          <Col md={4}>
            <h5>Follow Us</h5>
            <ul className="list-unstyled">
              <li><a href="#" className="text-light">Facebook</a></li>
              <li><a href="#" className="text-light">Twitter</a></li>
              <li><a href="#" className="text-light">Instagram</a></li>
              <li><a href="#" className="text-light">YouTube</a></li>
            </ul>
          </Col>
        </Row>
        <hr className="bg-light" />
        <p className="text-center mb-0">
          &copy; {new Date().getFullYear()} MovieStream. All rights reserved.
        </p>
      </Container>
    </footer>
  );
};

export default Footer;